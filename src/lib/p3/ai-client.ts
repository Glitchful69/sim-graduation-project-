// OWNER: P3. Browser helper for calling /api/ai/* from P3 modules. Errors become AiRequestError
// with a user-friendly message, so components can show it directly.
import type { AiErrorBody } from "./ai-contracts";

export class AiRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: AiErrorBody["code"],
  ) {
    super(message);
    this.name = "AiRequestError";
  }
  /** Retrying won't help for these (limit reached, bad input, not allowed). */
  get retryable(): boolean {
    return this.code !== "quota_exceeded" && this.code !== "not_reviewable" && this.code !== "invalid_request";
  }
}

export async function postAi<T>(path: "/api/ai/explain" | "/api/ai/letter" | "/api/ai/review", body: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new AiRequestError("Network error. Check your connection and try again.", 0);
  }
  const data = (await res.json().catch(() => null)) as (T & Partial<AiErrorBody>) | null;
  if (!res.ok || !data) {
    throw new AiRequestError(data?.error || `Something went wrong (error ${res.status}). Please try again.`, res.status, data?.code);
  }
  return data;
}
