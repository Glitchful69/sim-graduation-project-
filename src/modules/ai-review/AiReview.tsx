"use client";
// OWNER: P3. AI Review: pick ONE CV or motivation letter, accept the consent notice, get read-only feedback.
// Documents are read through P4's packages repo.
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Info, ShieldCheck, Sparkles } from "lucide-react";
import { Button, Card, EmptyState, Select, Spinner } from "@/components/ui";
import { DOC_TYPE_LABELS } from "@/lib/enums";
import { aiErrorTitle, AiRequestError, postAi } from "@/lib/p3/ai-client";
import {
  AI_REVIEW_ONLY_MESSAGE,
  isReviewable,
  MAX_REVIEW_CHARS,
  truncateForReview,
  type ReviewRequest,
  type ReviewResponse,
} from "@/lib/p3/ai-contracts";
import { ErrorNotice, errorMessage, LoadingBlock } from "@/modules/compatibility/ui";
import { listDocuments } from "@/repos/packages";
import type { Document } from "@/types";
import { documentReviewText, MIN_REVIEW_CHARS } from "./document-text";
import { ReviewResultView } from "./ReviewResultView";

const linkClass = "font-medium text-indigo-600 hover:underline";

export function AiReview() {
  const [documents, setDocuments] = useState<Document[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState("");
  const [consent, setConsent] = useState(false);
  const [running, setRunning] = useState(false);
  const [runError, setRunError] = useState<{ docId: string; error: AiRequestError } | null>(null);
  const [review, setReview] = useState<{ docId: string; data: ReviewResponse } | null>(null);

  const load = useCallback(async () => {
    setDocuments(null);
    setLoadError(null);
    try {
      const docs = await listDocuments();
      setDocuments([...docs].sort((a, b) => b.updated_at.localeCompare(a.updated_at)));
    } catch (err) {
      setLoadError(errorMessage(err));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const selected = useMemo(() => documents?.find((d) => d.id === selectedId) ?? null, [documents, selectedId]);
  const reviewable = selected ? isReviewable(selected.doc_type) : false;
  const text = useMemo(() => (selected && reviewable ? documentReviewText(selected) : null), [selected, reviewable]);
  const trimmedLen = text?.trim().length ?? 0;
  const isTooShort = Boolean(text) && trimmedLen < MIN_REVIEW_CHARS;
  const willTruncate = trimmedLen > MAX_REVIEW_CHARS;
  const canRun = !!selected && reviewable && !!text && !isTooShort && consent && !running;
  const shownReview = review && review.docId === selectedId ? review.data : null;
  const shownError = runError && runError.docId === selectedId ? runError.error : null;

  const run = async () => {
    if (running || !selected || !text || text.trim().length < MIN_REVIEW_CHARS || !isReviewable(selected.doc_type)) {
      return;
    }
    const docId = selected.id;
    setRunning(true);
    setRunError(null);
    try {
      // Minimal data: only the document type and its (truncated) text are sent.
      const { text: reviewText, truncated: clientTruncated } = truncateForReview(text);
      const data = await postAi<ReviewResponse>("/api/ai/review", {
        doc_type: selected.doc_type,
        text: reviewText,
      } satisfies ReviewRequest);
      setReview({ docId, data: { ...data, truncated: data.truncated || clientTruncated } });
    } catch (err) {
      const aiErr = err instanceof AiRequestError ? err : new AiRequestError("The review failed.", 0);
      setRunError({ docId, error: aiErr });
    } finally {
      setRunning(false);
    }
  };

  if (documents === null && !loadError) return <LoadingBlock label="Loading your documents…" />;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">AI Review</h1>
        <p className="mt-1 text-sm text-slate-600">
          Get feedback on one CV or motivation letter at a time: the essential changes, your strengths, and anything
          missing.
        </p>
      </div>

      {loadError ? (
        <ErrorNotice title="We couldn't load your documents" message={loadError} onRetry={load} />
      ) : documents && documents.length === 0 ? (
        <EmptyState
          title="No documents to review yet"
          description="Create a CV or motivation letter in SIMS, or upload one as a PDF, and it will appear here."
          action={
            <div className="flex flex-wrap justify-center gap-3 text-sm">
              <Link href="/cv-builder" className={linkClass}>
                CV Builder
              </Link>
              <Link href="/letter-assistant" className={linkClass}>
                Letter Assistant
              </Link>
              <Link href="/workspace" className={linkClass}>
                Upload in My Applications
              </Link>
            </div>
          }
        />
      ) : (
        documents && (
          <Card className="space-y-5">
            <Select
              label="Document to review"
              name="review-document"
              placeholder="Choose one document…"
              options={documents.map((d) => ({
                value: d.id,
                label: `${d.title} · ${DOC_TYPE_LABELS[d.doc_type]} · ${d.source === "generated" ? "Created in SIMS" : "Uploaded PDF"}`,
              }))}
              value={selectedId}
              disabled={running}
              onChange={(e) => {
                setSelectedId(e.target.value);
                setConsent(false);
                setRunError(null);
              }}
            />

            {selected && !reviewable && (
              <div className="flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                <Info size={18} className="mt-0.5 shrink-0 text-slate-500" />
                <div>
                  <p className="font-medium text-slate-900">{AI_REVIEW_ONLY_MESSAGE}.</p>
                  <p className="mt-0.5">
                    For other documents, open an opportunity on the{" "}
                    <Link href="/compatibility" className={linkClass}>
                      Opportunities
                    </Link>{" "}
                    page to check which required documents your package contains.
                  </p>
                </div>
              </div>
            )}

            {selected && reviewable && !text && (
              <ErrorNotice
                title="This document has no readable text"
                message="Upload a text-based PDF (not a scan), or create the document in SIMS, then try again."
              />
            )}

            {selected && reviewable && isTooShort && (
              <ErrorNotice
                title="Not enough text to review"
                message={`Only ${trimmedLen} ${trimmedLen === 1 ? "character" : "characters"} of readable text were found. Add at least ${MIN_REVIEW_CHARS} characters in the CV Builder, Letter Assistant, or upload a fuller PDF before requesting an AI review.`}
              />
            )}

            {selected && reviewable && text && !isTooShort && (
              <>
                {willTruncate && (
                  <p className="flex items-center gap-1.5 text-xs text-amber-700">
                    <Info size={14} className="shrink-0" aria-hidden /> This document is long: only the first{" "}
                    {MAX_REVIEW_CHARS.toLocaleString("en-US")} characters will be reviewed.
                  </p>
                )}

                <div className="space-y-3 rounded-lg border border-indigo-100 bg-indigo-50/50 p-4">
                  <p className="flex items-center gap-2 font-medium text-slate-900">
                    <ShieldCheck size={18} className="shrink-0 text-indigo-600" aria-hidden /> Before you send
                  </p>
                  <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
                    <li>
                      Only this document&apos;s text is sent to an AI service (Google Gemini). Your profile is not sent.
                    </li>
                    <li>E-mail addresses and phone numbers are removed first; generated CVs are sent without your name.</li>
                    <li>The AI is told not to invent facts. It can still make mistakes, so check every suggestion.</li>
                    <li>Feedback is read-only: nothing in your document changes.</li>
                  </ul>
                  <label className="flex items-start gap-2 text-sm font-medium text-slate-800">
                    <input
                      type="checkbox"
                      checked={consent}
                      disabled={running}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-indigo-600"
                    />
                    <span>I understand and agree to send this document&apos;s text for review.</span>
                  </label>
                </div>

                {shownError && (
                  <ErrorNotice
                    title={aiErrorTitle(shownError, "The review didn't complete")}
                    message={shownError.message}
                    onRetry={shownError.retryable ? run : undefined}
                  />
                )}

                <div className="flex flex-wrap items-center gap-3">
                  <Button type="button" onClick={run} disabled={!canRun}>
                    {running ? <Spinner className="h-4 w-4 border-white/40 border-t-white" /> : <Sparkles size={15} />}
                    {running ? "Reviewing document…" : shownReview ? "Review again" : "Review document"}
                  </Button>
                  {running && (
                    <span role="status" aria-live="polite" className="text-xs text-slate-500">
                      Analyzing your document. This usually takes a few seconds…
                    </span>
                  )}
                </div>
              </>
            )}
          </Card>
        )
      )}

      {shownReview && selected && <ReviewResultView review={shownReview} documentTitle={selected.title} />}
    </div>
  );
}
