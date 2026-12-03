// CampusKart — Shared Supabase Edge Function Helpers for Gemini AI
// Keeps CORS headers, JWT auth verification, active-account checks,
// per-user rate limiting, payload bounds, and Interactions API calls consistent.

import { createClient, type SupabaseClient, type User } from "npm:@supabase/supabase-js@2";

export const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
export const GEMINI_INTERACTIONS_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/interactions";
export const GEMINI_API_REVISION = "2026-05-20";

const rateStore = new Map<string, number[]>();

export function jsonResponse(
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

export function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

export function cleanNullableText(value: unknown, maxLen: number): string | null {
  const cleaned = cleanText(value, maxLen);
  if (!cleaned || /^(none|null|n\/a|unknown|na)$/i.test(cleaned)) return null;
  return cleaned;
}

export function cleanStringArray(value: unknown, maxItems: number, maxItemLen: number): string[] {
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

export function handleMethodAndConfig(req: Request): { errorResponse?: Response; geminiApiKey?: string; geminiModel?: string } {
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

export async function verifyActiveCaller(req: Request): Promise<{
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

export function checkRateLimit(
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

export async function readJsonBody(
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

export async function callGeminiStructured({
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
