"use client";
import { useEffect, useRef, useState } from "react";
import { Check, Copy, Download, FileText, Info, RefreshCw } from "lucide-react";
import { Badge, Button, Card, Spinner } from "@/components/ui";
import { aiErrorTitle, type AiRequestError } from "@/lib/p3/ai-client";
import { LETTER_TONE_LABELS, MAX_LETTER_CHARS, type LetterTone } from "@/lib/p3/ai-contracts";
import { ErrorNotice } from "@/modules/compatibility/ui";
import { slugifyFilename } from "./opportunity-meta";

interface OutputPanelProps {
  letterText: string;
  onChangeText: (value: string) => void;
  demo: boolean;
  generating: boolean;
  error: AiRequestError | null;
  selectedTitle: string | null;
  generatedForTitle: string | null;
  tone: LetterTone;
  canRegenerate: boolean;
  onRegenerate: () => void;
}

export function OutputPanel({
  letterText,
  onChangeText,
  demo,
  generating,
  error,
  selectedTitle,
  generatedForTitle,
  tone,
  canRegenerate,
  onRegenerate,
}: OutputPanelProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const downloadTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);
  const [downloaded, setDownloaded] = useState(false);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if (downloadTimerRef.current) clearTimeout(downloadTimerRef.current);
    };
  }, []);

  const words = letterText.trim() ? letterText.trim().split(/\s+/).length : 0;
  const hasPlaceholders = /\[[^\]]+\]/.test(letterText);
  const hasLetter = letterText.length > 0;

  const errorMessageText = error
    ? [
        error.message,
        error.status === 429 && error.code !== "quota_exceeded"
          ? "This is a temporary AI provider rate limit — your SIMS daily allowance is separate."
          : null,
        error.status === 503
          ? "An administrator needs to verify the server Gemini configuration."
          : null,
        hasLetter ? "Your existing draft below has been kept intact." : null,
      ]
        .filter(Boolean)
        .join(" ")
    : "";

  const handleCopy = async () => {
    if (!letterText.trim()) return;
    setCopyError(null);
    try {
      await navigator.clipboard.writeText(letterText);
    } catch {
      const el = textareaRef.current;
      el?.select();
      if (!el || !document.execCommand("copy")) {
        setCopyError("Copy failed. Select the text and copy it manually.");
        return;
      }
    }
    setCopied(true);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadTxt = () => {
    if (!letterText.trim()) return;
    const slug = slugifyFilename(generatedForTitle || selectedTitle || "motivation-letter");
    const blob = new Blob([letterText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `specialized-motivation-letter-${slug}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setDownloaded(true);
    if (downloadTimerRef.current) clearTimeout(downloadTimerRef.current);
    downloadTimerRef.current = setTimeout(() => setDownloaded(false), 2500);
  };

  return (
    <Card className="flex flex-col space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-base font-semibold text-slate-900">Your Specialized Letter</h2>
          {hasLetter && demo && <Badge tone="amber">Demo simulation</Badge>}
        </div>
        <div className="flex items-center gap-2">
          {hasLetter && (
            <Badge tone="neutral" aria-live="polite">
              {words} {words === 1 ? "word" : "words"}
            </Badge>
          )}
        </div>
      </div>

      {error && (
        <ErrorNotice
          title={aiErrorTitle(error, "We couldn't generate your specialized letter")}
          message={errorMessageText}
          onRetry={error.retryable && canRegenerate ? onRegenerate : undefined}
        />
      )}

      {generating && !hasLetter ? (
        <div
          role="status"
          aria-live="polite"
          className="flex min-h-[26rem] flex-col items-center justify-center gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-6 text-center"
        >
          <Spinner className="h-7 w-7" />
          <div className="space-y-1">
            <p className="text-sm font-medium text-slate-800">
              Tailoring your motivation letter{selectedTitle ? ` for ${selectedTitle}` : ""}…
            </p>
            <p className="text-xs text-slate-500">
              Tone: {LETTER_TONE_LABELS[tone]} · Using only your provided details and placeholders for anything missing.
            </p>
          </div>
        </div>
      ) : !hasLetter ? (
        <div className="flex min-h-[26rem] flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-slate-300 bg-slate-50/50 p-8 text-center">
          <div className="rounded-full bg-indigo-50 p-3 text-indigo-600">
            <FileText size={24} />
          </div>
          <div className="max-w-sm space-y-1.5">
            <p className="text-sm font-semibold text-slate-800">Ready when you are</p>
            <p className="text-xs leading-relaxed text-slate-500">
              Pick an opportunity on the left, review your auto-filled profile details, choose a tone, and click{" "}
              <span className="font-medium text-slate-700">Generate Specialized Letter</span>. Your editable draft will
              appear right here.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {generating && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center gap-3 rounded-lg border border-indigo-200 bg-indigo-50/70 px-3.5 py-2.5 text-xs text-indigo-900"
            >
              <Spinner className="h-4 w-4 shrink-0" />
              <span>
                Generating a new draft{selectedTitle ? ` for ${selectedTitle}` : ""}… Your current draft stays intact if
                this request fails.
              </span>
            </div>
          )}

          {generatedForTitle && (
            <p className="text-xs text-slate-500">
              Tailored for <span className="font-medium text-slate-700">{generatedForTitle}</span> · Edit freely below.
            </p>
          )}

          {demo && (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
              AI is running in demo mode, so this is a structured template built from your inputs. Live mode uses Gemini
              to craft a full tailored letter.
            </p>
          )}

          {hasPlaceholders && (
            <div className="flex items-start gap-2 rounded-lg border border-indigo-200 bg-indigo-50/70 px-3 py-2 text-xs text-indigo-900">
              <Info size={14} className="mt-0.5 shrink-0 text-indigo-600" aria-hidden />
              <span>
                Replace any <code className="rounded bg-white/80 px-1 py-0.5 font-mono text-[11px]">[bracketed placeholders]</code>{" "}
                with your real details before submitting.
              </span>
            </div>
          )}

          <textarea
            ref={textareaRef}
            aria-label="Generated motivation letter"
            value={letterText}
            maxLength={MAX_LETTER_CHARS}
            disabled={generating}
            onChange={(e) => onChangeText(e.target.value)}
            rows={20}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-3 font-serif text-[15px] leading-relaxed text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 disabled:bg-slate-50 disabled:text-slate-600"
          />

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" variant="secondary" onClick={handleCopy} disabled={generating || !letterText.trim()}>
                {copied ? <Check size={15} className="text-emerald-600" /> : <Copy size={15} />}
                {copied ? "Copied!" : "Copy to Clipboard"}
              </Button>
              <Button type="button" variant="secondary" onClick={handleDownloadTxt} disabled={generating || !letterText.trim()}>
                {downloaded ? <Check size={15} className="text-emerald-600" /> : <Download size={15} />}
                {downloaded ? "Downloaded .txt" : "Download .txt"}
              </Button>
            </div>
            <Button type="button" variant="ghost" onClick={onRegenerate} disabled={generating || !canRegenerate}>
              <RefreshCw size={15} className={generating ? "animate-spin" : undefined} />{" "}
              {generating ? "Regenerating…" : "Regenerate"}
            </Button>
          </div>

          {copyError && <p className="text-xs text-red-600">{copyError}</p>}
          <p className="text-[11px] text-slate-500">
            Regenerating uses 1 credit from your daily letter generation limit and replaces the draft above.
          </p>
        </div>
      )}
    </Card>
  );
}
