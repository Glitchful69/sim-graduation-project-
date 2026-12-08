// OWNER: Person 1. Server-only Gemini wrapper (free tier). Used by /api/ai/* routes (Person 3).
import { GoogleGenAI } from "@google/genai";

const TIMEOUT_MS = 25_000;

function client() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not set");
  return new GoogleGenAI({ apiKey: key });
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("Gemini request timed out")), ms);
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
  const res = await withTimeout(
    client().models.generateContent({
      model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: opts.system,
        responseMimeType: opts.json ? "application/json" : "text/plain",
        maxOutputTokens: opts.maxOutputTokens ?? 2048,
      },
    }),
    TIMEOUT_MS,
  );
  const text = res.text;
  if (!text) throw new Error("Empty Gemini response");
  return text;
}

/** Retries once on any error. */
export async function generateText(prompt: string, opts: GenOptions = {}): Promise<string> {
  try {
    return await call(prompt, opts);
  } catch {
    return await call(prompt, opts);
  }
}

/** Returns parsed JSON; retries once on error or invalid JSON. */
export async function generateJson<T>(prompt: string, opts: Omit<GenOptions, "json"> = {}): Promise<T> {
  const run = async () => JSON.parse(await call(prompt, { ...opts, json: true })) as T;
  try {
    return await run();
  } catch {
    return await run();
  }
}
