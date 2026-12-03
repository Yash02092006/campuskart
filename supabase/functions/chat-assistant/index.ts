// CampusKart — Supabase Edge Function: chat-assistant
// Conversation-scoped Gemini Chat Assistant.
// Reads ONLY the active caller's authorized conversation, its latest messages,
// and safe public listing fields using the caller's RLS-scoped Supabase client.
// Never uses service_role, never touches other conversations, and never sends messages.

import {
  callGeminiStructured,
  checkRateLimit,
  cleanNullableText,
  cleanStringArray,
  cleanText,
  handleMethodAndConfig,
  jsonResponse,
  readJsonBody,
  verifyActiveCaller,
} from "../_shared/ai-core.ts";

const MAX_BODY_BYTES = 16 * 1024;
const MAX_MESSAGES_CONTEXT = 25;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type ChatAction =
  | "suggest_reply"
  | "negotiation"
  | "buyer_questions"
  | "improve_message"
  | "summarize";

const ALLOWED_ACTIONS = new Set<ChatAction>([
  "suggest_reply",
  "negotiation",
  "buyer_questions",
  "improve_message",
  "summarize",
]);

interface SafeListingContext {
  id: string;
  title: string;
  price: number;
  originalPrice: number | null;
  condition: string;
  pickupLocation: string;
  status: string;
  description: string;
}

function scanConversationSafety(
  messages: Array<{ role: string; text: string }>,
  draft: string,
  listingStatus: string,
): string[] {
  const combined = [draft, ...messages.map((m) => m.text)]
    .filter(Boolean)
    .join("\n")
    .toLowerCase();

  const hints: string[] = [];

  if (/\b(otp|upi\s*pin|mpin|scan\s*qr|qr\s*code|collect\s*request|request\s*money|verify\s*link|kyc)\b/i.test(combined)) {
    hints.push("Safety alert: Never scan QR codes, share OTPs/UPI PINs, or approve collect requests to 'receive' payment.");
  }

  if (/\b(advance|booking\s*amount|token\s*money|pay\s*first|pay\s*half|deposit\s*first|gift\s*card)\b/i.test(combined)) {
    hints.push("Safety alert: Avoid paying advance deposits before inspecting the item in person on campus.");
  }

  if (/\b(courier|parcel|ship|shipping|dtdc|delhivery|india\s*post|outside\s*campus)\b/i.test(combined)) {
    hints.push("Campus pickup tip: CampusKart is designed for in-person on-campus handoffs rather than courier shipping.");
  }

  if (/\b(whatsapp|telegram|insta|instagram|bit\.ly|tinyurl|http:\/\/|https:\/\/)\b/i.test(combined)) {
    hints.push("Stay safe: Keep chat records inside CampusKart and verify unknown links carefully before opening.");
  }

  if (listingStatus === "RESERVED" && hints.length < 4) {
    hints.push("Note: This listing is currently RESERVED — confirm pickup timing clearly before paying.");
  }

  return hints.slice(0, 4);
}

function mergeSafetyHints(deterministic: string[], modelHints: string[]): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const raw of [...deterministic, ...modelHints]) {
    const clean = cleanText(raw, 220);
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
    if (out.length >= 4) break;
  }
  return out;
}

const CHAT_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    suggestions: {
      type: "array",
      items: { type: "string" },
      description: "1 to 3 concise, editable draft messages the user can review before inserting into chat.",
    },
    summary: {
      type: ["string", "null"],
      description: "Concise bullet-free or short summary when summarizing the chat, otherwise null.",
    },
    safetyHints: {
      type: "array",
      items: { type: "string" },
      description: "Brief campus safety or anti-scam reminders if relevant to the conversation context.",
    },
  },
  required: ["suggestions", "summary", "safetyHints"],
};

Deno.serve(async (req: Request) => {
  const init = handleMethodAndConfig(req);
  if (init.errorResponse) return init.errorResponse;

  const auth = await verifyActiveCaller(req);
  if (auth.errorResponse || !auth.user || !auth.supabase) {
    return auth.errorResponse!;
  }

  const rl = checkRateLimit("chat-assistant", auth.user.id, 12, 60);
  if (!rl.allowed) {
    return jsonResponse(
      {
        code: "RATE_LIMIT_EXCEEDED",
        error: "Too many AI chat requests. Please wait a moment before trying again.",
        retryAfterSec: rl.retryAfterSec,
      },
      429,
      { "Retry-After": String(rl.retryAfterSec || 30) },
    );
  }

  const parsed = await readJsonBody(req, MAX_BODY_BYTES);
  if (parsed.errorResponse || !parsed.body) return parsed.errorResponse!;

  const conversationId = cleanText(parsed.body.conversationId, 64);
  if (!UUID_RE.test(conversationId)) {
    return jsonResponse(
      { code: "VALIDATION_ERROR", error: "A valid conversationId is required." },
      400,
    );
  }

  const action = cleanText(parsed.body.action, 40) as ChatAction;
  if (!ALLOWED_ACTIONS.has(action)) {
    return jsonResponse(
      {
        code: "VALIDATION_ERROR",
        error: "Action must be one of: suggest_reply, negotiation, buyer_questions, improve_message, summarize.",
      },
      400,
    );
  }

  const draft = cleanText(parsed.body.draft, 1000);
  if (action === "improve_message" && !draft) {
    return jsonResponse(
      { code: "VALIDATION_ERROR", error: "Type a message in the box first so AI can improve your wording." },
      400,
    );
  }

  // Strictly scoped read using the caller's RLS-authenticated Supabase client.
  const { data: conv, error: convError } = await auth.supabase
    .from("conversations")
    .select("id, listing_id, buyer_id, seller_id, created_at")
    .eq("id", conversationId)
    .maybeSingle();

  if (convError) {
    console.error("conversations lookup error:", convError.message);
    return jsonResponse({ code: "DB_ERROR", error: "Could not load conversation context." }, 500);
  }

  if (!conv || (conv.buyer_id !== auth.user.id && conv.seller_id !== auth.user.id)) {
    return jsonResponse(
      { code: "FORBIDDEN", error: "You do not have access to this conversation." },
      403,
    );
  }

  const callerRole: "buyer" | "seller" = conv.buyer_id === auth.user.id ? "buyer" : "seller";

  const { data: rawListing, error: listingError } = await auth.supabase
    .from("listings")
    .select("id, title, price, original_price, condition, pickup_location, status, description")
    .eq("id", conv.listing_id)
    .maybeSingle();

  if (listingError) {
    console.error("listing lookup error:", listingError.message);
    return jsonResponse({ code: "DB_ERROR", error: "Could not load listing details for this chat." }, 500);
  }

  if (!rawListing) {
    return jsonResponse(
      { code: "LISTING_NOT_FOUND", error: "This listing is no longer available." },
      404,
    );
  }

  const listing: SafeListingContext = {
    id: String(rawListing.id),
    title: cleanText(rawListing.title, 120),
    price: Number(rawListing.price || 0),
    originalPrice: rawListing.original_price != null ? Number(rawListing.original_price) : null,
    condition: cleanText(rawListing.condition, 40),
    pickupLocation: cleanText(rawListing.pickup_location, 120),
    status: cleanText(rawListing.status, 30) || "ACTIVE",
    description: cleanText(rawListing.description, 600),
  };

  if ((listing.status === "SOLD" || listing.status === "REMOVED") && action !== "summarize") {
    return jsonResponse(
      {
        code: "LISTING_CLOSED",
        error: `This listing is ${listing.status}. New reply suggestions are disabled, though chat summary remains available.`,
      },
      400,
    );
  }

  const { data: rawMessages, error: msgError } = await auth.supabase
    .from("messages")
    .select("sender_id, body, created_at")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: false })
    .limit(MAX_MESSAGES_CONTEXT);

  if (msgError) {
    console.error("messages lookup error:", msgError.message);
    return jsonResponse({ code: "DB_ERROR", error: "Could not load messages for this chat." }, 500);
  }

  const safeMessages = [...(rawMessages || [])]
    .reverse()
    .map((m) => ({
      role: m.sender_id === conv.buyer_id ? "Buyer" : "Seller",
      text: cleanText(m.body, 500),
    }))
    .filter((m) => m.text.length > 0);

  const deterministicSafety = scanConversationSafety(safeMessages, draft, listing.status);

  const actionGoals: Record<ChatAction, string> = {
    suggest_reply:
      "Provide 2 to 3 natural, polite reply options suited to the caller's role and recent chat messages.",
    negotiation:
      "Provide 2 to 3 respectful campus-friendly negotiation messages anchored strictly to the real INR price/originalPrice/condition shown in listing details.",
    buyer_questions: callerRole === "buyer"
      ? "Provide 2 to 3 helpful inspection, usage, accessory, or pickup verification questions the buyer can ask about this specific listing."
      : "Provide 2 to 3 clear proactive details the seller can share (condition check, included items, campus handoff window).",
    improve_message:
      "Rewrite and polish the caller's draft into 2 to 3 clearer, polite variations while keeping their original intent and numbers unchanged.",
    summarize:
      "Summarize the conversation status, price/pickup points agreed or pending, and optionally up to 2 short next-step message ideas.",
  };

  const systemInstruction = [
    "You are CampusKart AI Chat Assistant helping university students communicate clearly in ONE specific listing chat.",
    "STRICT RULES:",
    "1) Use ONLY the provided listing context, conversation messages, and caller draft.",
    "2) NEVER invent specs, defects, accessories, discounts, warranties, or pickup times that were not stated.",
    "3) Every suggestion must be short (1-3 sentences), natural, polite, and editable before sending.",
    "4) Keep INR currency formatting when referencing prices.",
    "5) Only add safetyHints when genuinely helpful (e.g., on-campus daylight handoff, cash/UPI after inspection, or warning against advance payment / QR / OTP requests).",
    `6) Current task (${action}): ${actionGoals[action]}`,
  ].join("\n");

  const promptPayload = {
    callerRole: callerRole === "buyer" ? "Buyer" : "Seller",
    action,
    listing: {
      title: listing.title,
      priceINR: listing.price,
      originalPriceINR: listing.originalPrice,
      condition: listing.condition,
      pickupLocation: listing.pickupLocation,
      status: listing.status,
      description: listing.description,
    },
    callerDraft: draft || null,
    recentMessages: safeMessages,
  };

  const aiResult = await callGeminiStructured({
    apiKey: init.geminiApiKey!,
    model: init.geminiModel!,
    systemInstruction,
    input: JSON.stringify(promptPayload),
    schema: CHAT_RESPONSE_SCHEMA,
    maxOutputTokens: 700,
    timeoutMs: 16_000,
  });

  if (aiResult.errorResponse || !aiResult.data) {
    return aiResult.errorResponse!;
  }

  const suggestions = cleanStringArray(aiResult.data.suggestions, 3, 280);
  const summary = action === "summarize"
    ? cleanNullableText(aiResult.data.summary, 600) || "Conversation reviewed — ask or confirm price and campus pickup details next."
    : cleanNullableText(aiResult.data.summary, 400);
  const modelSafety = cleanStringArray(aiResult.data.safetyHints, 3, 220);
  const safetyHints = mergeSafetyHints(deterministicSafety, modelSafety);

  return jsonResponse({
    action,
    callerRole,
    listingStatus: listing.status,
    suggestions,
    summary,
    safetyHints,
    disclaimer: "AI suggestions only — review and edit before sending. CampusKart never sends messages automatically.",
    model: init.geminiModel,
    source: "gemini",
  });
});
