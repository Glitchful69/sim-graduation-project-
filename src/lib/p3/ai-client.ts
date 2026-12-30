// OWNER: P3. Browser helper for calling /api/ai/* from P3 modules. Errors become AiRequestError
// with a user-friendly message, so components can show it directly.
import type { AiErrorBody } from "./ai-contracts";

const NON_RETRYABLE_STATUSES = new Set([400, 401, 403, 422, 429, 503]);

export class AiRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: AiErrorBody["code"],
  ) {
    super(message);
    this.name = "AiRequestError";
  }
  /** Retrying won't help for auth, limit, config, or validation errors. */
  get retryable(): boolean {
    if (NON_RETRYABLE_STATUSES.has(this.status)) return false;
    return (
      this.code !== "quota_exceeded" &&
      this.code !== "not_reviewable" &&
      this.code !== "invalid_request" &&
      this.code !== "unauthorized"
    );
  }
}

function friendlyHttpError(status: number, serverMessage?: string): string {
  if (serverMessage?.trim()) return serverMessage.trim();
  switch (status) {
    case 401:
      return "Please sign in to use AI features.";
    case 422:
      return "We couldn't read this document. Please upload a valid, unlocked text-based PDF.";
    case 429:
      return "You've reached today's AI usage limit. Please try again tomorrow.";
    case 503:
      return "The AI service is not configured right now. Please try again later.";
    case 502:
    case 504:
      return "The AI service didn't respond in time. Please try again in a moment.";
    default:
      return "Something went wrong. Please try again.";
  }
}

export function aiErrorTitle(error: AiRequestError, fallback: string): string {
  if (error.status === 401 || error.code === "unauthorized") return "Sign in required";
  if (error.code === "quota_exceeded") return "Daily limit reached";
  if (error.status === 429) return "AI provider rate limit";
  if (error.status === 503) return "AI service unavailable";
  if (error.status === 504) return "Request timed out";
  if (error.status === 422) return "Unreadable document";
  return fallback;
}

export async function postAi<T>(path: "/api/ai/explain" | "/api/ai/letter" | "/api/ai/review", body: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new AiRequestError("Network error. Check your connection and try again.", 0);
  }
  const data = (await res.json().catch(() => null)) as (T & Partial<AiErrorBody>) | null;
  if (!res.ok || !data) {
    throw new AiRequestError(friendlyHttpError(res.status, data?.error), res.status, data?.code);
  }
  return data;
}
