// OWNER: P3. POST /api/ai/review: read-only feedback on ONE CV or motivation letter.
// Safeguards: CV/letter only · minimal data (contact details redacted, text capped at MAX_REVIEW_CHARS)
// · prompt forbids fabrication · daily limit · one automatic retry (inside generateJson) · output validated.
// AI_MODE=mock returns simulated output (demo: true -> "Demo simulation" label in the UI).
import { isAiLive } from "@/lib/data-mode";
import { GeminiConfigError, generateJson } from "@/lib/gemini";
import {
  AI_REVIEW_ONLY_MESSAGE,
  isReviewable,
  reviewRequestSchema,
  truncateForReview,
  type ReviewResponse,
} from "@/lib/p3/ai-contracts";
import { buildReviewPrompt, reviewSystemPrompt } from "@/lib/p3/prompts";
import { normalizeReview, redactContactDetails } from "@/lib/p3/review-utils";
import { demoReview } from "@/lib/p3/templates";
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
} from "../_lib/http";

export async function POST(req: Request) {
  return handle(async () => {
    const user = await requireUser();
    if (!user.ok) return user.response;
    const body = await readBody(req, reviewRequestSchema);
    if (!body.ok) return body.response;
    const { doc_type } = body.data;

    if (!isReviewable(doc_type)) return aiError(400, "not_reviewable", AI_REVIEW_ONLY_MESSAGE);

    const { text, truncated } = truncateForReview(redactContactDetails(body.data.text));
    if (!text) return aiError(400, "invalid_request", "This document has no readable text to review.");

    if (isAiLive) {
      const cfg = requireGeminiConfig();
      if (!cfg.ok) return cfg.response;
    }

    const quota = await takeQuota(user.userId, "review");
    if (!quota.ok) return quota.response;

    if (!isAiLive) return Response.json({ ...demoReview(doc_type), demo: true, truncated } satisfies ReviewResponse);

    try {
      const raw = await generateJson<unknown>(buildReviewPrompt(doc_type, text), {
        system: reviewSystemPrompt(doc_type),
        maxOutputTokens: 4096,
      });
      const review = normalizeReview(raw);
      if (!review) return aiError(502, "ai_failed", "The AI returned an unexpected answer. Please try again.");
      return Response.json({ ...review, demo: false, truncated } satisfies ReviewResponse);
    } catch (err) {
      if (err instanceof GeminiConfigError) return aiError(503, "ai_failed", AI_NOT_CONFIGURED);
      console.error("[api/ai/review]", safeErrorSummary(err));
      return aiError(502, "ai_failed", AI_UNAVAILABLE);
    }
  });
}
