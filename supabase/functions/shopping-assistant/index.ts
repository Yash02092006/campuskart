// CampusKart — Supabase Edge Function: shopping-assistant (Self-Contained Dashboard Edition)
// CampusKart-ONLY AI Shopping Assistant backed strictly by live Supabase ACTIVE listings.
// Never queries or invents external websites (Amazon, Flipkart, etc.), never fabricates
// prices, sellers, availability, or specs, and verifies Cheapest / Best Value against real DB records.

import { createClient, type SupabaseClient, type User } from "npm:@supabase/supabase-js@2";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
const GEMINI_INTERACTIONS_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/interactions";
const GEMINI_API_REVISION = "2026-05-20";

const MAX_BODY_BYTES = 8 * 1024;
const MAX_BUDGET_INR = 10_000_000;

const rateStore = new Map<string, number[]>();

const ALLOWED_CATEGORIES = [
  "Books",
  "Electronics",
  "Stationery",
  "Furniture",
  "Sports",
  "Hostel Essentials",
  "Clothing",
  "Other",
];

const CONDITION_SCORES: Record<string, number> = {
  "New": 4,
  "Like New": 3,
  "Good": 2,
  "Used": 1,
};

const STOP_WORDS = new Set([
  "a", "an", "the", "for", "and", "or", "in", "on", "to", "of", "with", "under",
  "below", "max", "maximum", "budget", "between", "rs", "inr", "rupees", "price",
  "need", "want", "find", "show", "me", "good", "cheap", "cheapest", "best",
  "value", "which", "compare", "these", "two", "listing", "listings", "item",
  "items", "product", "products", "second", "hand", "used", "campuskart", "buy",
]);

interface DbListing {
  id: string;
  sellerId: string;
  sellerName: string;
  campus: string;
  title: string;
  description: string;
  category: string;
  condition: string;
  pickupLocation: string;
  price: number;
  originalPrice: number | null;
  imagePaths: string[];
  createdAt: string;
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

const SYSTEM_INSTRUCTION = `You are the CampusKart Shopping Assistant for university students in India.
Strict rules — ZERO exceptions:
1. Recommend and compare ONLY the actual CampusKart ACTIVE database listings provided in the JSON input.
2. NEVER invent products, IDs, prices, discounts, sellers, availability, or technical specifications not present in the provided listings.
3. NEVER mention, search, or compare Amazon, Flipkart, eBay, or any external store or website.
4. Respect the buyer's stated budget strictly: NEVER label an over-budget listing as within budget.
5. Distinguish "Cheapest Match" (strictly lowest price among within-budget suitable matches) from "Best Value" (considering price, condition, original price discount if any, and description detail). If both refer to the same item, set sameAsCheapest=true. If details are insufficient for a confident distinction, leave bestValueListingId=null.
6. Only use exact UUID strings from candidates[].id for cheapestListingId, bestValueListingId, recommendedIds, and comparisons[].listingId.
7. If no provided listings match the buyer's request, leave recommendedIds empty, set cheapestListingId=null and bestValueListingId=null, and state honestly that no matching products were found.`;

function parseOptionalBudget(value: unknown): number | null {
  if (value === undefined || value === null || value === "") return null;
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0 || num > MAX_BUDGET_INR) return null;
  return Math.round(num);
}

function parseShoppingIntent(query: string, explicitMin: number | null, explicitMax: number | null) {
  const lower = query.toLowerCase();

  let detectedMin = explicitMin;
  let detectedMax = explicitMax;

  // Extract "500-1000" or "500 to 1000" ranges if explicit bounds aren't provided.
  const rangeMatch = /(?:₹|rs\.?|inr)?\s*([\d,]+)\s*(?:-|–|to)\s*(?:₹|rs\.?|inr)?\s*([\d,]+)/i.exec(lower);
  if (rangeMatch && detectedMin === null && detectedMax === null) {
    const a = Number(rangeMatch[1].replace(/,/g, ""));
    const b = Number(rangeMatch[2].replace(/,/g, ""));
    if (Number.isFinite(a) && Number.isFinite(b) && a > 0 && b > 0) {
      detectedMin = Math.min(a, b);
      detectedMax = Math.max(a, b);
    }
  } else if (detectedMax === null) {
    const underMatch = /(?:under|below|less than|within|max(?:imum)?|up to|upto|budget(?:\s+of)?)\s*(?:₹|rs\.?|inr)?\s*([\d,]+)(k)?/i.exec(lower);
    if (underMatch) {
      let val = Number(underMatch[1].replace(/,/g, ""));
      if (underMatch[2]) val *= 1000;
      if (Number.isFinite(val) && val > 0 && val <= MAX_BUDGET_INR) {
        detectedMax = Math.round(val);
      }
    }
  }

  let matchedCategory: string | null = null;
  for (const cat of ALLOWED_CATEGORIES) {
    if (lower.includes(cat.toLowerCase())) {
      matchedCategory = cat;
      break;
    }
  }
  if (!matchedCategory) {
    if (/\b(book|books|textbook|notes|novel|guide)\b/i.test(lower)) matchedCategory = "Books";
    else if (/\b(laptop|phone|iphone|calculator|mouse|keyboard|headphone|earphone|charger|monitor)\b/i.test(lower)) matchedCategory = "Electronics";
    else if (/\b(table|chair|desk|shelf|mattress)\b/i.test(lower)) matchedCategory = "Furniture";
    else if (/\b(cricket|badminton|racket|cycle|football|gym)\b/i.test(lower)) matchedCategory = "Sports";
    else if (/\b(kettle|lamp|bucket|hostel|iron|extension)\b/i.test(lower)) matchedCategory = "Hostel Essentials";
  }

  const normalized = lower
    .replace(/₹/g, " ")
    .replace(/[\d,]+k?/g, " ")
    .replace(/[^a-z\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));

  return {
    keywords: Array.from(new Set(normalized)).slice(0, 8),
    category: matchedCategory,
    budgetMin: detectedMin,
    budgetMax: detectedMax,
    wantsCheapest: /\b(cheap|cheapest|lowest|affordable|budget)\b/i.test(lower),
    wantsCompare: /\b(compare|difference|vs|versus|better)\b/i.test(lower),
  };
}

function scoreListingRelevance(listing: DbListing, intent: ReturnType<typeof parseShoppingIntent>): number {
  const titleLower = listing.title.toLowerCase();
  const descLower = listing.description.toLowerCase();
  const catLower = listing.category.toLowerCase();
  let score = 0;

  if (intent.category && catLower === intent.category.toLowerCase()) {
    score += 4;
  }

  for (const kw of intent.keywords) {
    if (titleLower.includes(kw)) score += 6;
    else if (catLower.includes(kw)) score += 3;
    else if (descLower.includes(kw)) score += 2;
  }

  // Broad discovery queries ("cheapest", "compare") still match active listings when no narrow noun is missing.
  if (intent.keywords.length === 0 && (intent.wantsCheapest || intent.wantsCompare || intent.budgetMax !== null)) {
    score += 2;
  }

  return score;
}

function computeBestValueListing(items: DbListing[]): DbListing | null {
  if (items.length === 0) return null;
  if (items.length === 1) return items[0];

  const minPrice = Math.min(...items.map((i) => i.price));
  const maxPrice = Math.max(...items.map((i) => i.price));
  const span = Math.max(1, maxPrice - minPrice);

  let best = items[0];
  let bestScore = -Infinity;

  for (const item of items) {
    const condScore = (CONDITION_SCORES[item.condition] || 2) * 1.4;
    const priceScore = (1 - (item.price - minPrice) / span) * 2.5;
    const discountBonus = (item.originalPrice && item.originalPrice > item.price)
      ? ((item.originalPrice - item.price) / item.originalPrice) * 1.2
      : 0;
    const total = condScore + priceScore + discountBonus;
    if (total > bestScore || (total === bestScore && item.price < best.price)) {
      bestScore = total;
      best = item;
    }
  }

  return best;
}

Deno.serve(async (req: Request): Promise<Response> => {
  const precheck = handleMethodAndConfig(req);
  if (precheck.errorResponse) return precheck.errorResponse;
  const geminiApiKey = precheck.geminiApiKey!;
  const geminiModel = precheck.geminiModel!;

  const auth = await verifyActiveCaller(req);
  if (auth.errorResponse) return auth.errorResponse;
  const user = auth.user!;
  const supabase = auth.supabase!;

  const rate = checkRateLimit("shopping", user.id, 10, 60);
  if (!rate.allowed) {
    return jsonResponse(
      { code: "RATE_LIMITED", error: "Too many shopping queries. Please wait a minute before trying again." },
      429,
      { "Retry-After": String(rate.retryAfterSec || 60) },
    );
  }

  const parsedBodyRes = await readJsonBody(req, MAX_BODY_BYTES);
  if (parsedBodyRes.errorResponse) return parsedBodyRes.errorResponse;
  const rawBody = parsedBodyRes.body!;

  const queryText = cleanText(rawBody.query, 300);
  if (queryText.length < 2) {
    return jsonResponse({ code: "VALIDATION_ERROR", error: "Please enter what you are looking for (at least 2 characters)." }, 400);
  }

  const campusFilter = cleanText(rawBody.campus, 20).toLowerCase();
  const explicitMin = parseOptionalBudget(rawBody.budgetMin);
  const explicitMax = parseOptionalBudget(rawBody.budgetMax);
  const intent = parseShoppingIntent(queryText, explicitMin, explicitMax);

  // Query ONLY ACTIVE CampusKart database listings visible via caller's RLS scope.
  let dbQuery = supabase
    .from("listings")
    .select("id, seller_id, campus, title, description, category, condition, pickup_location, price, original_price, image_paths, status, created_at")
    .eq("status", "ACTIVE")
    .order("created_at", { ascending: false })
    .limit(60);

  if (campusFilter && campusFilter !== "all") {
    dbQuery = dbQuery.eq("campus", campusFilter);
  }

  const { data: rows, error: dbErr } = await dbQuery;
  if (dbErr) {
    return jsonResponse({ code: "DB_ERROR", error: "Could not search CampusKart listings right now." }, 502);
  }

  const activeRows = (rows || []).filter((r) => r && r.status === "ACTIVE" && Number(r.price) > 0);
  const sellerIds = Array.from(new Set(activeRows.map((r) => r.seller_id).filter(Boolean)));
  const profileMap: Record<string, { id: string; full_name: string; campus: string }> = {};

  if (sellerIds.length > 0) {
    const { data: pubProfiles } = await supabase
      .from("public_profiles")
      .select("id, full_name, campus")
      .in("id", sellerIds);
    (pubProfiles || []).forEach((p) => {
      if (p && p.id) profileMap[p.id] = p;
    });
  }

  const allListings: DbListing[] = activeRows.map((r) => ({
    id: r.id,
    sellerId: r.seller_id,
    sellerName: profileMap[r.seller_id]?.full_name || "Campus Member",
    campus: r.campus || "lpu",
    title: r.title,
    description: r.description || "",
    category: r.category,
    condition: r.condition,
    pickupLocation: r.pickup_location || "Campus",
    price: Number(r.price),
    originalPrice: r.original_price != null ? Number(r.original_price) : null,
    imagePaths: Array.isArray(r.image_paths) ? r.image_paths : [],
    createdAt: r.created_at,
  }));

  // Deterministic pre-filtering on keywords/category.
  const scored = allListings
    .map((item) => ({ item, score: scoreListingRelevance(item, intent) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.item.price - b.item.price)
    .map((entry) => entry.item);

  // Also include up to 15 allListings if query might be semantic (e.g., "item for coding") and keyword overlap was empty.
  const candidatesForSearch = scored.length > 0 ? scored : allListings;
  const candidatePool = candidatesForSearch.slice(0, 15);

  const overBudgetAlternatives = (intent.budgetMax !== null
    ? candidatePool.filter((item) => item.price > intent.budgetMax!)
    : [])
    .sort((a, b) => a.price - b.price)
    .slice(0, 3);

  // If zero ACTIVE items exist at all on CampusKart:
  if (allListings.length === 0) {
    return jsonResponse({
      source: "database",
      model: geminiModel,
      summary: "No matching products are currently available on CampusKart.",
      extractedIntent: {
        keywords: intent.keywords,
        category: intent.category,
        budgetMin: intent.budgetMin,
        budgetMax: intent.budgetMax,
      },
      cheapest: null,
      bestValue: null,
      sameAsCheapest: false,
      matches: [],
      overBudgetAlternatives: [],
      comparisons: [],
      disclaimer: "Recommendations use live ACTIVE CampusKart listings only.",
    }, 200);
  }

  // Build prompt for Gemini with ONLY real database listings (never external sites).
  const candidateJson = candidatePool.map((item) => ({
    id: item.id,
    title: item.title,
    category: item.category,
    condition: item.condition,
    price_inr: item.price,
    original_price_inr: item.originalPrice,
    campus: item.campus,
    pickup_location: item.pickupLocation,
    seller: item.sellerName,
    description: cleanText(item.description, 220),
    within_buyer_budget: (intent.budgetMax === null || item.price <= intent.budgetMax) &&
      (intent.budgetMin === null || item.price >= intent.budgetMin),
  }));

  const userPrompt = `Buyer request: "${queryText}"
Explicit budget constraints: min=${intent.budgetMin ?? "none"}, max=${intent.budgetMax ?? "none"}.
CampusKart ACTIVE database listings (${candidateJson.length} items):
${JSON.stringify(candidateJson, null, 2)}

Select ONLY matching items from the array above. Never invent any item or detail.`;

  const schema = {
    type: "object",
    properties: {
      summary: { type: "string" },
      detectedCategory: { type: ["string", "null"] },
      detectedBudgetMin: { type: ["integer", "null"] },
      detectedBudgetMax: { type: ["integer", "null"] },
      matchedListingIds: { type: "array", items: { type: "string" } },
      cheapestListingId: { type: ["string", "null"] },
      cheapestReason: { type: ["string", "null"] },
      bestValueListingId: { type: ["string", "null"] },
      bestValueReason: { type: ["string", "null"] },
      sameAsCheapest: { type: "boolean" },
      comparisons: {
        type: "array",
        items: {
          type: "object",
          properties: {
            listingId: { type: "string" },
            note: { type: "string" },
          },
          required: ["listingId", "note"],
        },
      },
    },
    required: [
      "summary",
      "matchedListingIds",
      "cheapestListingId",
      "cheapestReason",
      "bestValueListingId",
      "bestValueReason",
      "sameAsCheapest",
      "comparisons",
    ],
  };

  const aiResult = await callGeminiStructured({
    apiKey: geminiApiKey,
    model: geminiModel,
    systemInstruction: SYSTEM_INSTRUCTION,
    input: userPrompt,
    schema,
    maxOutputTokens: 900,
    timeoutMs: 20_000,
  });

  if (aiResult.errorResponse) return aiResult.errorResponse;
  const rawAi = aiResult.data!;

  // Strictly ground all returned IDs & prices back to verified PostgreSQL records.
  const dbMap = new Map(allListings.map((item) => [item.id, item]));
  const rawMatchedIds = Array.isArray(rawAi.matchedListingIds) ? rawAi.matchedListingIds : [];
  const verifiedMatchedAll = rawMatchedIds
    .map((id) => (typeof id === "string" ? dbMap.get(id) : undefined))
    .filter((item): item is DbListing => Boolean(item))
    .filter((item, idx, arr) => arr.findIndex((x) => x.id === item.id) === idx);

  const effectiveBudgetMax = intent.budgetMax ??
    (Number.isFinite(Number(rawAi.detectedBudgetMax)) && Number(rawAi.detectedBudgetMax) > 0
      ? Math.round(Number(rawAi.detectedBudgetMax))
      : null);
  const effectiveBudgetMin = intent.budgetMin ??
    (Number.isFinite(Number(rawAi.detectedBudgetMin)) && Number(rawAi.detectedBudgetMin) > 0
      ? Math.round(Number(rawAi.detectedBudgetMin))
      : null);

  const verifiedWithinBudget = verifiedMatchedAll.filter((item) => {
    if (effectiveBudgetMin !== null && item.price < effectiveBudgetMin) return false;
    if (effectiveBudgetMax !== null && item.price > effectiveBudgetMax) return false;
    return true;
  });

  const verifiedOverBudget = effectiveBudgetMax !== null
    ? (verifiedMatchedAll.filter((item) => item.price > effectiveBudgetMax).length > 0
      ? verifiedMatchedAll.filter((item) => item.price > effectiveBudgetMax)
      : overBudgetAlternatives)
      .sort((a, b) => a.price - b.price)
      .slice(0, 3)
    : [];

  if (verifiedWithinBudget.length === 0) {
    const emptyMsg = effectiveBudgetMax !== null
      ? `No matching products are currently available within ₹${effectiveBudgetMax.toLocaleString("en-IN")} on CampusKart.`
      : "No matching products are currently available on CampusKart.";
    return jsonResponse({
      source: "gemini",
      model: geminiModel,
      summary: emptyMsg,
      extractedIntent: {
        keywords: intent.keywords,
        category: cleanNullableText(rawAi.detectedCategory, 40) || intent.category,
        budgetMin: effectiveBudgetMin,
        budgetMax: effectiveBudgetMax,
      },
      cheapest: null,
      bestValue: null,
      sameAsCheapest: false,
      matches: [],
      overBudgetAlternatives: verifiedOverBudget,
      comparisons: [],
      disclaimer: "Recommendations use live ACTIVE CampusKart listings only.",
    }, 200);
  }

  // Enforce mathematical cheapest match among verified within-budget matches.
  const trueCheapest = [...verifiedWithinBudget].sort((a, b) => a.price - b.price)[0];
  const aiBestId = typeof rawAi.bestValueListingId === "string" ? rawAi.bestValueListingId : "";
  const aiBestMatch = verifiedWithinBudget.find((item) => item.id === aiBestId) ||
    computeBestValueListing(verifiedWithinBudget);

  const sameAsCheapest = Boolean(aiBestMatch && trueCheapest && aiBestMatch.id === trueCheapest.id);

  const rawComparisons = Array.isArray(rawAi.comparisons) ? rawAi.comparisons : [];
  const comparisons = rawComparisons
    .map((entry) => {
      if (!entry || typeof entry !== "object") return null;
      const obj = entry as Record<string, unknown>;
      const id = typeof obj.listingId === "string" ? obj.listingId : "";
      const note = cleanText(obj.note, 220);
      if (!id || !note || !verifiedWithinBudget.some((m) => m.id === id)) return null;
      return { listingId: id, note };
    })
    .filter((x): x is { listingId: string; note: string } => Boolean(x))
    .slice(0, 6);

  const cheapestReason = cleanNullableText(rawAi.cheapestReason, 220) ||
    `Lowest active price at ₹${trueCheapest.price.toLocaleString("en-IN")} (${trueCheapest.condition}).`;
  const bestValueReason = aiBestMatch
    ? (cleanNullableText(rawAi.bestValueReason, 220) ||
      `Balances ₹${aiBestMatch.price.toLocaleString("en-IN")} price with "${aiBestMatch.condition}" condition.`)
    : null;

  return jsonResponse({
    source: "gemini",
    model: geminiModel,
    summary: cleanText(rawAi.summary, 320) || `Found ${verifiedWithinBudget.length} active matching CampusKart listing(s).`,
    extractedIntent: {
      keywords: intent.keywords,
      category: cleanNullableText(rawAi.detectedCategory, 40) || intent.category,
      budgetMin: effectiveBudgetMin,
      budgetMax: effectiveBudgetMax,
    },
    cheapest: { listing: trueCheapest, reason: cheapestReason },
    bestValue: aiBestMatch ? { listing: aiBestMatch, reason: bestValueReason } : null,
    sameAsCheapest,
    matches: verifiedWithinBudget.slice(0, 10),
    overBudgetAlternatives: verifiedOverBudget,
    comparisons,
    disclaimer: "All recommendations come strictly from active CampusKart database listings. Prices and conditions should be verified directly with the seller.",
  }, 200);
});
