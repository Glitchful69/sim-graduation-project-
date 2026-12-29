// OWNER: Person 1. Server-only Gemini wrapper (free tier). Used by /api/ai/* routes (Person 3).
import { GoogleGenAI } from "@google/genai";

const TIMEOUT_MS = 25_000;

export class GeminiConfigError extends Error {
  constructor(message = "GEMINI_API_KEY is not set") {
    super(message);
    this.name = "GeminiConfigError";
  }
}

export class GeminiUpstreamError extends Error {
  constructor(message = "Upstream Gemini request failed") {
    super(message);
    this.name = "GeminiUpstreamError";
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
    .replace(/([?&]key=)[^&\s]+/gi, "$1[redacted]")
    .replace(/(Bearer\s+)\S+/gi, "$1[redacted]")
    .slice(0, 200);
}

function client(): GoogleGenAI {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) throw new GeminiConfigError("GEMINI_API_KEY is not set");
  return new GoogleGenAI({ apiKey: key });
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new GeminiUpstreamError("Gemini request timed out")), ms);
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

async function call(prompt: string, opts: GenOptions): Promise<string> {
  const ai = client();
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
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
    if (err instanceof GeminiConfigError || err instanceof GeminiUpstreamError) throw err;
    throw new GeminiUpstreamError(sanitizeErrorMessage(err));
  }
  const text = res.text;
  if (!text) throw new GeminiUpstreamError("Empty Gemini response");
  return text;
}

/** Retries once on transient/upstream errors; never retries missing configuration. */
export async function generateText(prompt: string, opts: GenOptions = {}): Promise<string> {
  try {
    return await call(prompt, opts);
  } catch (err) {
    if (err instanceof GeminiConfigError) throw err;
    return await call(prompt, opts);
  }
}

/** Returns parsed JSON; retries once on transient error or invalid JSON. */
export async function generateJson<T>(prompt: string, opts: Omit<GenOptions, "json"> = {}): Promise<T> {
  const run = async () => JSON.parse(await call(prompt, { ...opts, json: true })) as T;
  try {
    return await run();
  } catch (err) {
    if (err instanceof GeminiConfigError) throw err;
    return await run();
  }
}
