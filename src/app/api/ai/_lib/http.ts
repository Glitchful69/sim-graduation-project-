// OWNER: P3. Shared helpers for the /api/ai/* route handlers (server only).
// The leading underscore keeps this folder out of Next.js routing.
import type { z } from "zod";
import { consumeAiQuota, type AiKind } from "@/lib/ai-limit";
import {
  DEFAULT_GEMINI_MODEL,
  GeminiConfigError,
  GeminiUpstreamError,
  isGeminiConfigured,
  sanitizeErrorMessage,
} from "@/lib/gemini";
import { getServerUserId } from "@/lib/supabase/server";
import type { AiErrorBody } from "@/lib/p3/ai-contracts";

export function aiError(status: number, code: AiErrorBody["code"], error: string): Response {
  return Response.json({ error, code } satisfies AiErrorBody, { status });
}

export const AI_UNAVAILABLE = "The AI service is unavailable right now. Please try again in a moment.";
export const AI_NOT_CONFIGURED = "The AI service is not configured. Please set GEMINI_API_KEY on the server.";

const isDev = process.env.NODE_ENV !== "production";

/** Maps Gemini config, model, auth, rate-limit, and timeout errors to clear, safe HTTP responses. */
export function geminiErrorResponse(routeLabel: string, err: unknown): Response {
  if (err instanceof GeminiConfigError) {
    return aiError(503, "ai_failed", AI_NOT_CONFIGURED);
  }
  console.error(routeLabel, safeErrorSummary(err));

  if (err instanceof GeminiUpstreamError) {
    switch (err.kind) {
      case "auth":
        return aiError(
          503,
          "ai_failed",
          isDev
            ? "Gemini API authentication failed (401/403). Check GEMINI_API_KEY in .env.local."
            : AI_NOT_CONFIGURED,
        );
      case "model_not_found":
        return aiError(
          503,
          "ai_failed",
          isDev
            ? `Configured Gemini model was not found (404). Set GEMINI_MODEL=${DEFAULT_GEMINI_MODEL} in .env.local.`
            : AI_UNAVAILABLE,
        );
      case "rate_limit":
        return aiError(
          429,
          "ai_failed",
          "The AI provider is temporarily rate-limited. Please wait a minute and try again.",
        );
      case "timeout":
        return aiError(
          504,
          "ai_failed",
          "The AI service took too long to respond. Please try again in a moment.",
        );
      default:
        return aiError(
          502,
          "ai_failed",
          isDev ? `AI service error: ${err.message}` : AI_UNAVAILABLE,
        );
    }
  }

  return aiError(502, "ai_failed", isDev ? `AI service error: ${safeErrorSummary(err)}` : AI_UNAVAILABLE);
}

const QUOTA_LABELS: Record<AiKind, string> = {
  letter: "motivation letter generations",
  review: "document reviews",
  explain: "eligibility explanations",
};

/** Safe error summary for server logs: strips potential API keys and never dumps raw payloads. */
export function safeErrorSummary(err: unknown): string {
  return sanitizeErrorMessage(err);
}

/** Ensures GEMINI_API_KEY is configured before calling Gemini or consuming live quota. */
export function requireGeminiConfig(): { ok: true } | { ok: false; response: Response } {
  return isGeminiConfigured()
    ? { ok: true }
    : { ok: false, response: aiError(503, "ai_failed", AI_NOT_CONFIGURED) };
}

/** Parses and validates the JSON body. Returns the data, or a 400 response to send back. */
export async function readBody<S extends z.ZodType>(
  req: Request,
  schema: S,
): Promise<{ ok: true; data: z.output<S> } | { ok: false; response: Response }> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return { ok: false, response: aiError(400, "invalid_request", "The request body must be JSON.") };
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Invalid request.";
    return { ok: false, response: aiError(400, "invalid_request", message) };
  }
  return { ok: true, data: parsed.data };
}

/** Signed-in user id, or a 401 response. Mock data mode always returns the demo user. */
export async function requireUser(): Promise<{ ok: true; userId: string } | { ok: false; response: Response }> {
  const userId = await getServerUserId();
  return userId
    ? { ok: true, userId }
    : { ok: false, response: aiError(401, "unauthorized", "Please sign in to use AI features.") };
}

/** Records one AI use against the per-feature daily limit, or returns a 429 response when reached. */
export async function takeQuota(userId: string, kind: AiKind): Promise<{ ok: true } | { ok: false; response: Response }> {
  const quota = await consumeAiQuota(userId, kind);
  return quota.ok
    ? { ok: true }
    : {
        ok: false,
        response: aiError(
          429,
          "quota_exceeded",
          `You've reached today's limit of ${quota.limit} ${QUOTA_LABELS[kind]}. Please try again tomorrow.`,
        ),
      };
}

/** Catches anything unexpected so the client always receives the JSON error shape. */
export async function handle(fn: () => Promise<Response>): Promise<Response> {
  try {
    return await fn();
  } catch (err) {
    console.error("[api/ai]", safeErrorSummary(err));
    return aiError(500, "server_error", "Something went wrong on our side. Please try again.");
  }
}

/** Gemini sometimes adds markdown even when asked not to. The letter must be plain text. */
export function toPlainText(text: string): string {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/__(.+?)__/g, "$1")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
