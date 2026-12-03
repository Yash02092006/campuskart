// CampusKart — Supabase Edge Function: chat-assistant (Self-Contained Dashboard Edition)
// Conversation-scoped Gemini Chat Assistant.
// Reads ONLY the active caller's authorized conversation, its latest messages,
// and safe public listing fields using the caller's RLS-scoped Supabase client.
// Never uses service_role, never touches other conversations, and never sends messages.

import { createClient, type SupabaseClient, type User } from "npm:@supabase/supabase-js@2";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
const GEMINI_INTERACTIONS_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/interactions";
const GEMINI_API_REVISION = "2026-05-20";

const MAX_BODY_BYTES = 16 * 1024;
const MAX_MESSAGES_CONTEXT = 25;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const rateStore = new Map<string, number[]>();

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

function jsonResponse(
  body: Record<string, unknown>,
  status = 200,
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...CORS_HEADERS,
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...extraHeaders,
    },
  });
}

function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

function cleanNullableText(value: unknown, maxLen: number): string | null {
  const cleaned = cleanText(value, maxLen);
  if (!cleaned || /^(none|null|n\/a|unknown|na)$/i.test(cleaned)) return null;
  return cleaned;
}

function cleanStringArray(value: unknown, maxItems: number, maxItemLen: number): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of value) {
    const cleaned = cleanText(item, maxItemLen);
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(cleaned);
    if (out.length >= maxItems) break;
  }
  return out;
}

function handleMethodAndConfig(req: Request): { errorResponse?: Response; geminiApiKey?: string; geminiModel?: string } {
  if (req.method === "OPTIONS") {
    return { errorResponse: new Response(null, { status: 204, headers: CORS_HEADERS }) };
  }
  if (req.method !== "POST") {
    return {
      errorResponse: jsonResponse({ code: "METHOD_NOT_ALLOWED", error: "Only POST requests are supported." }, 405),
    };
  }

  const geminiApiKey = (Deno.env.get("GEMINI_API_KEY") || "").trim();
  if (!geminiApiKey) {
    return {
      errorResponse: jsonResponse({
        code: "AI_NOT_CONFIGURED",
        error: "AI assistant is not configured on the server yet.",
      }, 503),
    };
  }

  const geminiModel = (Deno.env.get("GEMINI_MODEL") || "").trim() || DEFAULT_GEMINI_MODEL;
  return { geminiApiKey, geminiModel };
}

async function verifyActiveCaller(req: Request): Promise<{
  user?: User;
  supabase?: SupabaseClient;
  errorResponse?: Response;
}> {
  const supabaseUrl = (Deno.env.get("SUPABASE_URL") || "").trim();
  const supabaseAnonKey = (Deno.env.get("SUPABASE_ANON_KEY") || "").trim();
  if (!supabaseUrl || !supabaseAnonKey) {
    return {
      errorResponse: jsonResponse({
        code: "SERVER_MISCONFIGURED",
        error: "Authentication service is temporarily unavailable.",
      }, 500),
    };
  }

  const authHeader = req.headers.get("Authorization") || "";
  if (!/^Bearer\s+\S+/i.test(authHeader)) {
    return {
      errorResponse: jsonResponse({
        code: "AUTH_REQUIRED",
        error: "Please sign in to use Gemini AI features.",
      }, 401),
    };
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: authHeader } },
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: userData, error: authError } = await supabase.auth.getUser();
  const user = userData?.user;
  if (authError || !user) {
    return {
      errorResponse: jsonResponse({
        code: "AUTH_INVALID",
        error: "Your session is invalid or expired. Please sign in again.",
      }, 401),
    };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("account_status")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.account_status && profile.account_status !== "active") {
    return {
      errorResponse: jsonResponse({
        code: "ACCOUNT_RESTRICTED",
        error: "Your account is restricted from using AI assistance.",
      }, 403),
    };
  }

  return { user, supabase };
}

function checkRateLimit(
  scope: string,
  userId: string,
  maxPerMinute: number,
  maxPerHour: number,
): { allowed: boolean; retryAfterSec?: number } {
  const key = `${scope}:${userId}`;
  const now = Date.now();
  const hourMs = 3_600_000;
  const minMs = 60_000;

  const existing = (rateStore.get(key) || []).filter((ts) => now - ts < hourMs);

  if (existing.length >= maxPerHour) {
    const retryAfterSec = Math.max(1, Math.ceil((hourMs - (now - existing[0])) / 1000));
    rateStore.set(key, existing);
    return { allowed: false, retryAfterSec };
  }

  const lastMin = existing.filter((ts) => now - ts < minMs);
  if (lastMin.length >= maxPerMinute) {
    const retryAfterSec = Math.max(1, Math.ceil((minMs - (now - lastMin[0])) / 1000));
    rateStore.set(key, existing);
    return { allowed: false, retryAfterSec };
  }

  existing.push(now);
  rateStore.set(key, existing);

  if (rateStore.size > 2000) {
    for (const [k, list] of rateStore.entries()) {
      const fresh = list.filter((ts) => now - ts < hourMs);
      if (fresh.length === 0) rateStore.delete(k);
      else rateStore.set(k, fresh);
    }
  }

  return { allowed: true };
}

async function readJsonBody(
  req: Request,
  maxBytes: number,
): Promise<{ body?: Record<string, unknown>; errorResponse?: Response }> {
  const contentType = req.headers.get("Content-Type") || "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return {
      errorResponse: jsonResponse({ code: "INVALID_CONTENT_TYPE", error: "Content-Type must be application/json." }, 415),
    };
  }

  let raw = "";
  try {
    const headerLen = Number(req.headers.get("Content-Length") || "0");
    if (Number.isFinite(headerLen) && headerLen > maxBytes) {
      return {
        errorResponse: jsonResponse({ code: "PAYLOAD_TOO_LARGE", error: "Request payload is too large." }, 413),
      };
    }
    raw = await req.text();
    if (new TextEncoder().encode(raw).byteLength > maxBytes) {
      return {
        errorResponse: jsonResponse({ code: "PAYLOAD_TOO_LARGE", error: "Request payload is too large." }, 413),
      };
    }
  } catch {
    return {
      errorResponse: jsonResponse({ code: "INVALID_BODY", error: "Could not read request body." }, 400),
    };
  }

  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {
        errorResponse: jsonResponse({ code: "VALIDATION_ERROR", error: "Request body must be a JSON object." }, 400),
      };
    }
    return { body: parsed as Record<string, unknown> };
  } catch {
    return {
      errorResponse: jsonResponse({ code: "INVALID_JSON", error: "Invalid JSON payload." }, 400),
    };
  }
}

function extractInteractionJsonText(interaction: Record<string, unknown>): string {
  if (Array.isArray(interaction.steps)) {
    const chunks: string[] = [];
    for (const step of interaction.steps) {
      if (!step || typeof step !== "object") continue;
      const stepObj = step as Record<string, unknown>;
      if (stepObj.type === "model_output" && Array.isArray(stepObj.content)) {
        for (const item of stepObj.content) {
          if (item && typeof item === "object") {
            const part = item as Record<string, unknown>;
            if (part.type === "text" && typeof part.text === "string") {
              chunks.push(part.text);
            }
          }
        }
      }
    }
    if (chunks.length > 0) return chunks.join("").trim();
  }

  if (typeof interaction.output_text === "string" && interaction.output_text.trim()) {
    return interaction.output_text.trim();
  }

  if (Array.isArray(interaction.outputs)) {
    const chunks: string[] = [];
    for (const out of interaction.outputs) {
      if (out && typeof out === "object") {
        const outObj = out as Record<string, unknown>;
        if (outObj.type === "text" && typeof outObj.text === "string") {
          chunks.push(outObj.text);
        }
      }
    }
    if (chunks.length > 0) return chunks.join("").trim();
  }

  return "";
}

async function callGeminiStructured({
  apiKey,
  model,
  systemInstruction,
  input,
  schema,
  maxOutputTokens = 900,
  timeoutMs = 18_000,
}: {
  apiKey: string;
  model: string;
  systemInstruction: string;
  input: unknown;
  schema: Record<string, unknown>;
  maxOutputTokens?: number;
  timeoutMs?: number;
}): Promise<{ data?: Record<string, unknown>; errorResponse?: Response }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const resp = await fetch(GEMINI_INTERACTIONS_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
        "Api-Revision": GEMINI_API_REVISION,
      },
      body: JSON.stringify({
        model,
        store: false,
        system_instruction: systemInstruction,
        input,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema,
        },
        generation_config: {
          max_output_tokens: maxOutputTokens,
        },
      }),
      signal: controller.signal,
    });

    if (!resp.ok) {
      console.error("Gemini upstream error status:", resp.status);
      if (resp.status === 429) {
        return {
          errorResponse: jsonResponse({
            code: "GEMINI_QUOTA_EXCEEDED",
            error: "Gemini AI quota limit reached right now. Try again shortly.",
          }, 429),
        };
      }
      if (resp.status >= 500 || resp.status === 408) {
        return {
          errorResponse: jsonResponse({
            code: "GEMINI_UNAVAILABLE",
            error: "Gemini AI service is temporarily unavailable.",
          }, 503),
        };
      }
      return {
        errorResponse: jsonResponse({
          code: "GEMINI_REQUEST_FAILED",
          error: "Could not complete AI request right now.",
        }, 502),
      };
    }

    const interactionJson = await resp.json() as Record<string, unknown>;
    const rawText = extractInteractionJsonText(interactionJson);
    if (!rawText) {
      return {
        errorResponse: jsonResponse({
          code: "GEMINI_EMPTY_RESPONSE",
          error: "AI service returned an empty response.",
        }, 502),
      };
    }

    const stripped = rawText.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
    const parsed = JSON.parse(stripped) as Record<string, unknown>;
    return { data: parsed };
  } catch (err) {
    const isAbort = err instanceof DOMException && err.name === "AbortError";
    console.error("Gemini invocation failure:", isAbort ? "timeout" : "unexpected_error");
    return {
      errorResponse: jsonResponse({
        code: isAbort ? "GEMINI_TIMEOUT" : "GEMINI_UNAVAILABLE",
        error: isAbort
          ? "AI request timed out. Please try again."
          : "AI service is temporarily unavailable.",
      }, isAbort ? 504 : 502),
    };
  } finally {
    clearTimeout(timer);
  }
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
