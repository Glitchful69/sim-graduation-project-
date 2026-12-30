// OWNER: Person 1. Server-only Gemini wrapper (free tier). Used by /api/ai/* routes (Person 3).
import { GoogleGenAI } from "@google/genai";

const TIMEOUT_MS = 45_000;
export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";

export type GeminiErrorKind = "auth" | "model_not_found" | "rate_limit" | "timeout" | "upstream";

export class GeminiConfigError extends Error {
  constructor(message = "GEMINI_API_KEY is not set") {
    super(message);
    this.name = "GeminiConfigError";
  }
}

export class GeminiUpstreamError extends Error {
  readonly kind: GeminiErrorKind;
  readonly status?: number;

  constructor(message = "Upstream Gemini request failed", kind: GeminiErrorKind = "upstream", status?: number) {
    super(message);
    this.name = "GeminiUpstreamError";
    this.kind = kind;
    this.status = status;
  }
}

/** True when a non-empty GEMINI_API_KEY is present in process.env. */
export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

/** Redacts potential API keys or bearer tokens and bounds length for safe server logging. */
export function sanitizeErrorMessage(err: unknown): string {
  const raw = err instanceof Error ? `${err.name}: ${err.message}` : "Unknown error";
  return raw
    .replace(/AIza[0-9A-Za-z_-]{10,}/g, "[redacted-key]")
    .replace(/AQ\.[0-9A-Za-z._-]{10,}/g, "[redacted-key]")
    .replace(/([?&]key=)[^&\s]+/gi, "$1[redacted]")
    .replace(/(Bearer\s+)\S+/gi, "$1[redacted]")
    .slice(0, 240);
}

function extractStatus(err: unknown): number | undefined {
  if (err && typeof err === "object" && "status" in err && typeof err.status === "number") {
    return err.status;
  }
  return undefined;
}

function classifyGeminiError(err: unknown): GeminiUpstreamError {
  if (err instanceof GeminiUpstreamError) return err;
  const status = extractStatus(err);
  const summary = sanitizeErrorMessage(err);
  const lower = summary.toLowerCase();

  if (status === 401 || status === 403 || lower.includes("api_key_invalid") || lower.includes("api key not valid")) {
    return new GeminiUpstreamError(summary, "auth", status);
  }
  if (status === 404 || lower.includes("not_found") || lower.includes("no longer available")) {
    return new GeminiUpstreamError(summary, "model_not_found", status ?? 404);
  }
  if (status === 429 || lower.includes("resource_exhausted") || lower.includes("quota")) {
    return new GeminiUpstreamError(summary, "rate_limit", status ?? 429);
  }
  return new GeminiUpstreamError(summary, "upstream", status);
}

function client(): GoogleGenAI {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) throw new GeminiConfigError("GEMINI_API_KEY is not set");
  return new GoogleGenAI({ apiKey: key });
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new GeminiUpstreamError("Gemini request timed out", "timeout", 504)), ms);
    p.then(
      (v) => {
        clearTimeout(t);
        resolve(v);
      },
      (e) => {
        clearTimeout(t);
        reject(e);
      },
    );
  });
}

interface GenOptions {
  system?: string;
  json?: boolean;
  maxOutputTokens?: number;
}

async function callModel(model: string, prompt: string, opts: GenOptions): Promise<string> {
  const ai = client();
  let res;
  try {
    res = await withTimeout(
      ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction: opts.system,
          responseMimeType: opts.json ? "application/json" : "text/plain",
          maxOutputTokens: opts.maxOutputTokens ?? 2048,
        },
      }),
      TIMEOUT_MS,
    );
  } catch (err) {
    if (err instanceof GeminiConfigError) throw err;
    throw classifyGeminiError(err);
  }
  const text = res.text;
  if (!text) throw new GeminiUpstreamError("Empty Gemini response", "upstream", 502);
  return text;
}

async function call(prompt: string, opts: GenOptions): Promise<string> {
  const configured = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
  try {
    return await callModel(configured, prompt, opts);
  } catch (err) {
    // If the configured model (e.g. deprecated gemini-2.5-flash) returns 404 NOT_FOUND,
    // transparently fall back to DEFAULT_GEMINI_MODEL so live features keep working.
    if (err instanceof GeminiUpstreamError && err.kind === "model_not_found" && configured !== DEFAULT_GEMINI_MODEL) {
      console.warn(
        `[gemini] Configured model "${configured}" returned 404; falling back to "${DEFAULT_GEMINI_MODEL}".`,
      );
      return await callModel(DEFAULT_GEMINI_MODEL, prompt, opts);
    }
    throw err;
  }
}

function shouldRetry(err: unknown): boolean {
  if (err instanceof GeminiConfigError) return false;
  if (err instanceof GeminiUpstreamError) {
    return err.kind === "upstream" || err.kind === "timeout";
  }
  return true;
}

/** Retries once on transient/upstream errors; never retries missing config, auth, 404 model, or 429 rate-limit errors. */
export async function generateText(prompt: string, opts: GenOptions = {}): Promise<string> {
  try {
    return await call(prompt, opts);
  } catch (err) {
    if (!shouldRetry(err)) throw err;
    return await call(prompt, opts);
  }
}

/** Returns parsed JSON; retries once on transient error or invalid JSON. */
export async function generateJson<T>(prompt: string, opts: Omit<GenOptions, "json"> = {}): Promise<T> {
  const run = async () => JSON.parse(await call(prompt, { ...opts, json: true })) as T;
  try {
    return await run();
  } catch (err) {
    if (!shouldRetry(err)) throw err;
    return await run();
  }
}
