// OWNER: P3. POST /api/ai/letter: generates a motivation letter from the 9 answers (+ optional extras).
// AI_MODE=mock returns a canned letter built from the answers (demo: true). Daily limit enforced in both modes.
import { isAiLive } from "@/lib/data-mode";
import { GeminiConfigError, generateText } from "@/lib/gemini";
import { letterRequestSchema, MAX_LETTER_CHARS, type LetterResponse } from "@/lib/p3/ai-contracts";
import { requiredKeys } from "@/lib/p3/letter-questions";
import { buildLetterPrompt, LETTER_SYSTEM } from "@/lib/p3/prompts";
import { demoLetter } from "@/lib/p3/templates";
import {
  AI_NOT_CONFIGURED,
  AI_UNAVAILABLE,
  aiError,
  handle,
  readBody,
  requireGeminiConfig,
  requireUser,
  safeErrorSummary,
  takeQuota,
  toPlainText,
} from "../_lib/http";

export async function POST(req: Request) {
  return handle(async () => {
    const user = await requireUser();
    if (!user.ok) return user.response;
    const body = await readBody(req, letterRequestSchema);
    if (!body.ok) return body.response;
    const input = body.data;

    const answers = input.answers as Record<string, string | undefined>;
    const missing = requiredKeys(input.field).filter((k) => !answers[k]?.trim());
    if (missing.length) {
      return aiError(400, "invalid_request", `Please answer all required questions (missing: ${missing.map((k) => k.toUpperCase()).join(", ")}).`);
    }

    if (isAiLive) {
      const cfg = requireGeminiConfig();
      if (!cfg.ok) return cfg.response;
    }

    const quota = await takeQuota(user.userId, "letter");
    if (!quota.ok) return quota.response;

    if (!isAiLive) return Response.json({ text: demoLetter(input), demo: true } satisfies LetterResponse);

    try {
      const text = toPlainText(await generateText(buildLetterPrompt(input), { system: LETTER_SYSTEM, maxOutputTokens: 4096 }));
      if (!text) return aiError(502, "ai_failed", AI_UNAVAILABLE);
      return Response.json({ text: text.slice(0, MAX_LETTER_CHARS), demo: false } satisfies LetterResponse);
    } catch (err) {
      if (err instanceof GeminiConfigError) return aiError(503, "ai_failed", AI_NOT_CONFIGURED);
      console.error("[api/ai/letter]", safeErrorSummary(err));
      return aiError(502, "ai_failed", AI_UNAVAILABLE);
    }
  });
}
