// OWNER: P3. Read-only display of an AI review. No inline edits, nothing applied automatically.
import { CircleCheck, Info, Sparkles } from "lucide-react";
import { Badge, Card } from "@/components/ui";
import { MAX_REVIEW_CHARS, type ReviewResponse } from "@/lib/p3/ai-contracts";

export function ReviewResultView({ review, documentTitle }: { review: ReviewResponse; documentTitle: string }) {
  return (
    <Card className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <Sparkles size={18} className="text-indigo-600" />
        <h2 className="text-lg font-semibold text-slate-900">Review of &ldquo;{documentTitle}&rdquo;</h2>
        {review.demo && <Badge tone="amber">Demo simulation</Badge>}
      </div>
      {review.demo && (
        <p className="text-xs text-slate-500">
          AI is in demo mode: this is sample feedback to show how a review looks, not a review of your document.
        </p>
      )}
      {review.truncated && (
        <p className="flex items-center gap-1.5 text-xs text-amber-700">
          <Info size={14} /> Only the first {MAX_REVIEW_CHARS.toLocaleString("en-US")} characters were reviewed.
        </p>
      )}

      {review.no_changes_needed ? (
        <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-emerald-900">
          <CircleCheck size={18} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-medium">No essential changes needed</p>
            <p className="text-sm text-emerald-800">This document already covers what matters. Small edits are up to you.</p>
          </div>
        </div>
      ) : (
        <section className="space-y-2">
          <h3 className="font-semibold text-slate-900">Essential changes</h3>
          <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-800">
            {review.essential_changes.map((c, i) => (
              <li key={i}>{c}</li>
            ))}
          </ol>
        </section>
      )}

      {review.strengths.length > 0 && (
        <section className="space-y-2">
          <h3 className="font-semibold text-slate-900">Strengths</h3>
          <ul className="space-y-1.5 text-sm text-slate-800">
            {review.strengths.map((s, i) => (
              <li key={i} className="flex gap-2">
                <CircleCheck size={16} className="mt-0.5 shrink-0 text-emerald-600" /> {s}
              </li>
            ))}
          </ul>
        </section>
      )}

      {review.missing_information.length > 0 && (
        <section className="space-y-2">
          <h3 className="font-semibold text-slate-900">Missing information</h3>
          <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-800">
            {review.missing_information.map((m, i) => (
              <li key={i}>{m}</li>
            ))}
          </ul>
        </section>
      )}

      <p className="border-t border-slate-100 pt-4 text-xs text-slate-500">
        This review is read-only and suggestions are never applied automatically. Make any changes yourself in the CV
        Builder, the Letter Assistant or your original file. Check every suggestion: AI can make mistakes.
      </p>
    </Card>
  );
}
