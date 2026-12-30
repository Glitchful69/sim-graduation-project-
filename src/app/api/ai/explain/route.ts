// OWNER: P3. POST /api/ai/explain: plain-language explanation of an ALREADY COMPUTED compatibility result.
// The AI never changes the tier: the tier is re-derived from the statuses here, echoed back unchanged,
// and the UI always shows the engine's tier, never anything the AI says.
// AI_MODE=mock, missing key, quota reached, or any AI error -> template explanation (source: "template").
import { isAiLive } from "@/lib/data-mode";
import { generateText, isGeminiConfigured } from "@/lib/gemini";
import { consumeAiQuota } from "@/lib/ai-limit";
import { tierFor } from "@/lib/p3/eligibility";
import { explainRequestSchema, type ExplainResponse } from "@/lib/p3/ai-contracts";
import { buildExplainPrompt, EXPLAIN_SYSTEM } from "@/lib/p3/prompts";
import { explainTemplate } from "@/lib/p3/templates";
import { aiError, handle, readBody, requireUser, safeErrorSummary } from "../_lib/http";

export async function POST(req: Request) {
  return handle(async () => {
    const user = await requireUser();
    if (!user.ok) return user.response;
    const body = await readBody(req, explainRequestSchema);
    if (!body.ok) return body.response;
    const input = body.data;

    // Integrity check: the tier must follow from the statuses by the 3-tier rule.
    const tier = tierFor(input.results.map((r) => r.status));
    if (tier !== input.tier) return aiError(400, "invalid_request", "The tier does not match the requirement results.");

    const template = () =>
      Response.json({ explanation: explainTemplate(input), tier, source: "template" } satisfies ExplainResponse);

    if (!isAiLive) return template();
    if (!isGeminiConfigured()) {
      console.error("[api/ai/explain] GEMINI_API_KEY is not set; falling back to template");
      return template();
    }

    const quota = await consumeAiQuota(user.userId, "explain");
    if (!quota.ok) return template(); // explanations degrade gracefully instead of failing

    try {
      const text = (await generateText(buildExplainPrompt(input), { system: EXPLAIN_SYSTEM, maxOutputTokens: 2048 })).trim();
      if (!text) return template();
      return Response.json({ explanation: text.slice(0, 2000), tier, source: "ai" } satisfies ExplainResponse);
    } catch (err) {
      console.error("[api/ai/explain] falling back to template:", safeErrorSummary(err));
      return template();
    }
  });
}
