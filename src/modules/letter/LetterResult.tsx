"use client";
// OWNER: P3. Generated letter: editable text, copy as plain text, save to a package, then PDF export.
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Copy, FileDown, Save } from "lucide-react";
import { Badge, Button, Card, Input, Select, Spinner } from "@/components/ui";
import { FIELD_LABELS, type Field } from "@/lib/enums";
import { MAX_LETTER_CHARS } from "@/lib/p3/ai-contracts";
import { todayISO } from "@/lib/utils";
import { ErrorNotice, errorMessage } from "@/modules/compatibility/ui";
import { listPackages, saveGenerated } from "@/repos/packages";
import type { ApplicationPackage, LetterContent } from "@/types";
import { exportTextToPdf } from "./pdf";

interface SavedState {
  docId: string;
  text: string;
  packageId: string;
  title: string;
}

export function LetterResult({
  text,
  demo,
  field,
  answers,
  onChange,
}: {
  text: string;
  demo: boolean;
  field: Field;
  answers: Record<string, string>;
  onChange: (text: string) => void;
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const exportTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);

  const [packages, setPackages] = useState<ApplicationPackage[] | null>(null);
  const [packagesError, setPackagesError] = useState<string | null>(null);
  const [packageId, setPackageId] = useState("");
  const [title, setTitle] = useState(`Motivation letter – ${FIELD_LABELS[field]} – ${todayISO()}`);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState<SavedState | null>(null);
  const [exporting, setExporting] = useState(false);
  const [exported, setExported] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if (exportTimerRef.current) clearTimeout(exportTimerRef.current);
    };
  }, []);

  const loadPackages = useCallback(async () => {
    setPackages(null);
    setPackagesError(null);
    try {
      setPackages(await listPackages());
    } catch (err) {
      setPackagesError(errorMessage(err));
    }
  }, []);

  useEffect(() => {
    void loadPackages();
  }, [loadPackages]);

  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const upToDate = saved !== null && saved.text === text && saved.packageId === packageId && saved.title === title.trim();

  const copy = async () => {
    setCopyError(null);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Older browsers / non-secure context: fall back to selecting the text.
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

  const save = async () => {
    if (!packageId || !title.trim() || !text.trim()) return;
    setSaving(true);
    setSaveError(null);
    try {
      const content: LetterContent = { field, answers, text };
      const doc = await saveGenerated({
        id: saved?.docId, // re-saving updates the same document
        doc_type: "motivation_letter",
        title: title.trim(),
        content,
        package_id: packageId,
      });
      setSaved({ docId: doc.id, text, packageId, title: title.trim() });
    } catch (err) {
      setSaveError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const exportPdf = () => {
    if (!upToDate || !text.trim()) return;
    setExporting(true);
    setExportError(null);
    setExported(false);
    try {
      exportTextToPdf(title.trim() || "Motivation letter", text);
      setExported(true);
      if (exportTimerRef.current) clearTimeout(exportTimerRef.current);
      exportTimerRef.current = setTimeout(() => setExported(false), 2500);
    } catch (err) {
      setExportError(errorMessage(err, "PDF export failed. Please try again."));
    } finally {
      setExporting(false);
    }
  };

  return (
    <Card className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold text-slate-900">Your motivation letter</h2>
          {demo && <Badge tone="amber">Demo simulation</Badge>}
        </div>
        <span className="text-xs text-slate-500">{words} words</span>
      </div>
      {demo && (
        <p className="text-xs text-slate-500">
          AI is in demo mode, so this letter is a template built from your answers. Live mode writes a full letter.
        </p>
      )}

      <div className="space-y-2">
        <label htmlFor="letter-text" className="block text-sm font-medium text-slate-700">
          Edit the text freely. Check every fact before you send it.
        </label>
        <textarea
          id="letter-text"
          ref={textareaRef}
          value={text}
          maxLength={MAX_LETTER_CHARS}
          onChange={(e) => onChange(e.target.value)}
          rows={20}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 font-serif text-[15px] leading-relaxed text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
        />
        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" variant="secondary" onClick={copy} disabled={!text.trim()}>
            {copied ? <Check size={15} /> : <Copy size={15} />} {copied ? "Copied" : "Copy as plain text"}
          </Button>
          {copyError && <span className="text-sm text-red-700">{copyError}</span>}
        </div>
      </div>

      <div className="space-y-3 border-t border-slate-100 pt-5">
        <div>
          <h3 className="font-semibold text-slate-900">Save to an application package</h3>
          <p className="text-xs text-slate-500">PDF export becomes available once the letter is saved to a package.</p>
        </div>

        {packagesError ? (
          <ErrorNotice title="We couldn't load your application packages" message={packagesError} onRetry={loadPackages} />
        ) : packages === null ? (
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Spinner /> Loading your packages…
          </div>
        ) : packages.length === 0 ? (
          <div className="space-y-2 text-sm text-slate-600">
            <p>
              You don&apos;t have any application packages yet.{" "}
              <Link
                href="/workspace"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-indigo-600 hover:underline"
              >
                Create one in My Applications
              </Link>{" "}
              (opens in a new tab), then refresh below so you don&apos;t lose this letter.
            </p>
            <Button type="button" variant="secondary" onClick={loadPackages}>
              Refresh packages
            </Button>
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            <Input label="Document title" name="letter-title" value={title} maxLength={150} onChange={(e) => setTitle(e.target.value)} />
            <Select
              label="Package"
              name="letter-package"
              placeholder="Choose a package…"
              options={packages.map((p) => ({ value: p.id, label: p.name }))}
              value={packageId}
              onChange={(e) => setPackageId(e.target.value)}
            />
          </div>
        )}

        {saveError && <ErrorNotice title="Saving failed" message={saveError} />}
        {exportError && <ErrorNotice title="PDF export failed" message={exportError} />}

        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" onClick={save} disabled={saving || upToDate || !packageId || !title.trim() || !text.trim()}>
            {saving ? <Spinner className="h-4 w-4 border-white/40 border-t-white" /> : <Save size={15} />}
            {saved ? (upToDate ? "Saved" : "Save changes") : "Save to package"}
          </Button>
          <Button type="button" variant="secondary" onClick={exportPdf} disabled={!upToDate || !text.trim() || exporting}>
            {exported ? <Check size={15} /> : <FileDown size={15} />}{" "}
            {exporting ? "Exporting…" : exported ? "PDF downloaded" : "Export PDF"}
          </Button>
          {saved && !upToDate && <span className="text-xs text-amber-700">You have unsaved changes. Save them to export.</span>}
          {upToDate && (
            <span className="text-xs text-emerald-700">
              Saved.{" "}
              <Link href="/workspace" className="font-medium underline">
                View in My Applications
              </Link>
            </span>
          )}
        </div>
      </div>
    </Card>
  );
}
