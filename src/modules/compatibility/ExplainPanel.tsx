"use client";
// OWNER: P3. Asks /api/ai/explain to put an already computed result into plain language.
// The tier shown on the page always comes from the rules engine; this text never changes it.
import { useMemo, useState } from "react";
import { Sparkles } from "lucide-react";
import { Badge, Button, Spinner } from "@/components/ui";
import { aiErrorTitle, AiRequestError, postAi } from "@/lib/p3/ai-client";
import type { ExplainRequest, ExplainResponse } from "@/lib/p3/ai-contracts";
import { requirementLabel } from "@/lib/p3/eligibility";
import type { CompatibilityResult, Opportunity } from "@/types";
import { ErrorNotice } from "./ui";

type State =
  | { status: "idle" }
  | { status: "loading"; key: string }
  | { status: "done"; key: string; data: ExplainResponse }
  | { status: "error"; key: string; error: AiRequestError };

export function ExplainPanel({ opportunity, result }: { opportunity: Opportunity; result: CompatibilityResult }) {
  // Minimal data: labels + statuses only, never the student's own grade, nationality or languages.
  const payload = useMemo<ExplainRequest>(
    () => ({
      opportunity: {
        title: opportunity.title,
        organization: opportunity.organization,
        type: opportunity.type,
        academic_level: opportunity.academic_level,
        field: opportunity.field,
      },
      tier: result.tier,
      results: result.results.map((r) => ({ label: requirementLabel(r.requirement, opportunity), status: r.status })),
    }),
    [opportunity, result],
  );
  // If the profile changes, the result changes, and an older explanation no longer applies.
  const key = useMemo(() => JSON.stringify(payload), [payload]);
  const [state, setState] = useState<State>({ status: "idle" });
  const current = state.status !== "idle" && state.key === key ? state : ({ status: "idle" } as const);

  const run = async () => {
    if (current.status === "loading") return;
    setState({ status: "loading", key });
    try {
      const data = await postAi<ExplainResponse>("/api/ai/explain", payload);
      setState({ status: "done", key, data });
    } catch (err) {
      const error = err instanceof AiRequestError ? err : new AiRequestError("Could not get an explanation.", 0);
      setState({ status: "error", key, error });
    }
  };

  return (
    <div className="space-y-3 border-t border-slate-100 pt-4" aria-live="polite">
      {current.status === "idle" && (
        <div className="flex min-h-[52px] flex-wrap items-center gap-3">
          <Button type="button" variant="secondary" onClick={run}>
            <Sparkles size={15} /> Explain this result
          </Button>
          <span className="text-xs text-slate-500">A short plain-language summary of the checks above.</span>
        </div>
      )}
      {current.status === "loading" && (
        <div
          role="status"
          className="flex min-h-[76px] items-center gap-3 rounded-lg border border-indigo-100 bg-indigo-50/40 px-4 py-3 text-sm text-slate-600"
        >
          <Spinner />
          <div>
            <p className="font-medium text-slate-800">Writing an explanation…</p>
            <p className="text-xs text-slate-500">Summarizing the rule checks above in plain language.</p>
          </div>
        </div>
      )}
      {current.status === "error" && (
        <ErrorNotice
          title={aiErrorTitle(current.error, "We couldn't explain this result")}
          message={current.error.message}
          onRetry={current.error.retryable ? run : undefined}
        />
      )}
      {current.status === "done" && (
        <div className="rounded-lg border border-indigo-100 bg-indigo-50/60 p-4">
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-indigo-700">
              <Sparkles size={13} aria-hidden />{" "}
              {current.data.source === "ai" ? "AI explanation" : "Rule-based summary"}
            </p>
            {current.data.source === "template" && <Badge tone="neutral">Template fallback</Badge>}
          </div>
          <p className="whitespace-pre-line text-sm leading-relaxed text-slate-800">{current.data.explanation}</p>
          <p className="mt-2 text-xs text-slate-500">
            The compatibility result above is calculated by SIMS rules. This explanation never changes it.
          </p>
        </div>
      )}
    </div>
  );
}
