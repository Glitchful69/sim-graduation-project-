"use client";
// OWNER: P4. Client-side PDF export helpers using jsPDF.
// P3 imports exportTextToPdf from here — keep its signature (title: string, text: string) stable.
import { jsPDF } from "jspdf";
import { CV_ADDITIONAL_TYPE_LABELS } from "@/lib/enums";
import type { CvAdditionalEntry, CvContent } from "@/types";

const PAGE_MARGIN = 48;
const LINE_HEIGHT = 15;
const SECTION_GAP = 14;

function sanitizeFilename(name: string, fallback: string): string {
  const cleaned = (name ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${cleaned || fallback}.pdf`;
}

function createWriter(doc: jsPDF) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const maxWidth = pageWidth - PAGE_MARGIN * 2;
  let y = PAGE_MARGIN;

  const ensureSpace = (needed = LINE_HEIGHT) => {
    if (y + needed > pageHeight - PAGE_MARGIN) {
      doc.addPage();
      y = PAGE_MARGIN;
    }
  };

  const writeLines = (
    text: string,
    opts?: { fontSize?: number; bold?: boolean; italic?: boolean; color?: [number, number, number]; lineHeight?: number },
  ) => {
    const trimmed = (text ?? "").trim();
    if (!trimmed) return;
    const fontSize = opts?.fontSize ?? 10.5;
    const lh = opts?.lineHeight ?? Math.max(LINE_HEIGHT, fontSize * 1.38);
    const style = opts?.bold && opts?.italic ? "bolditalic" : opts?.bold ? "bold" : opts?.italic ? "italic" : "normal";
    doc.setFont("helvetica", style);
    doc.setFontSize(fontSize);
    if (opts?.color) {
      doc.setTextColor(opts.color[0], opts.color[1], opts.color[2]);
    } else {
      doc.setTextColor(25, 28, 36);
    }

    const lines = doc.splitTextToSize(trimmed, maxWidth) as string[];
    for (const line of lines) {
      ensureSpace(lh);
      doc.text(line, PAGE_MARGIN, y);
      y += lh;
    }
  };

  const writeSectionHeading = (title: string) => {
    ensureSpace(32);
    y += 6;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11.5);
    doc.setTextColor(55, 48, 163);
    doc.text(title.toUpperCase(), PAGE_MARGIN, y);
    y += 5;
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.75);
    doc.line(PAGE_MARGIN, y, pageWidth - PAGE_MARGIN, y);
    y += SECTION_GAP;
  };

  const addGap = (pts: number) => {
    y += pts;
  };

  return { writeLines, writeSectionHeading, addGap, ensureSpace };
}

function formatDateRange(start?: string, end?: string): string {
  const s = start?.trim() || "";
  const e = end?.trim() || "";
  if (s && e) return `${s} – ${e}`;
  if (s) return `${s} – Present`;
  if (e) return e;
  return "";
}

function formatAdditionalEntry(entry: CvAdditionalEntry): { header: string; detail?: string } | null {
  const label = CV_ADDITIONAL_TYPE_LABELS[entry.type] ?? "Other";
  if (entry.type === "reference") {
    const parts = [entry.name?.trim(), entry.role?.trim(), entry.organization?.trim()].filter(Boolean);
    if (parts.length === 0) return null;
    const [name, ...rest] = parts;
    return {
      header: `${label}: ${name}${rest.length ? ` — ${rest.join(", ")}` : ""}`,
      detail: entry.description?.trim() || undefined,
    };
  }
  const title = entry.title?.trim();
  const date = entry.date?.trim();
  const desc = entry.description?.trim();
  if (!title && !desc) return null;
  const header = `${label}: ${title || "Entry"}${date ? ` (${date})` : ""}`;
  return { header, detail: desc || undefined };
}

/**
 * Exports a structured CV (one text-only template, no photo, omitting empty sections) to a PDF download.
 */
export function exportCvToPdf(cv: CvContent, fileName?: string): void {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const w = createWriter(doc);

  const personal = cv?.personal;
  const name = (personal?.full_name ?? "").trim() || "Curriculum Vitae";
  w.writeLines(name, { fontSize: 20, bold: true, color: [15, 23, 42], lineHeight: 26 });

  const contactParts = [
    personal?.email?.trim(),
    personal?.phone?.trim(),
    personal?.location?.trim(),
  ].filter(Boolean);
  if (contactParts.length > 0) {
    w.writeLines(contactParts.join("  |  "), { fontSize: 10, color: [71, 85, 105], lineHeight: 15 });
  }

  if (personal?.summary?.trim()) {
    w.writeSectionHeading("Summary");
    w.writeLines(personal.summary, { fontSize: 10.5 });
  }

  const experience = (Array.isArray(cv?.experience) ? cv.experience : []).filter(
    (e) =>
      Boolean(e) &&
      ((e.title ?? "").trim() || (e.organization ?? "").trim() || (e.description ?? "").trim()),
  );
  if (experience.length > 0) {
    w.writeSectionHeading("Experience");
    experience.forEach((exp, idx) => {
      const range = formatDateRange(exp.start_date, exp.end_date);
      const titleLine = [(exp.title ?? "").trim(), (exp.organization ?? "").trim()]
        .filter(Boolean)
        .join(" — ");
      if (titleLine) {
        w.writeLines(titleLine, { fontSize: 11, bold: true, color: [15, 23, 42] });
      }
      if (range) {
        w.writeLines(range, { fontSize: 9.5, italic: true, color: [100, 116, 139], lineHeight: 13 });
      }
      if (exp.description?.trim()) {
        w.writeLines(exp.description, { fontSize: 10.5 });
      }
      if (idx < experience.length - 1) w.addGap(8);
    });
  }

  const education = (Array.isArray(cv?.education) ? cv.education : []).filter(
    (e) =>
      Boolean(e) &&
      ((e.institution ?? "").trim() || (e.degree ?? "").trim() || (e.details ?? "").trim()),
  );
  if (education.length > 0) {
    w.writeSectionHeading("Education");
    education.forEach((edu, idx) => {
      const range = formatDateRange(edu.start_date, edu.end_date);
      const head = [(edu.degree ?? "").trim(), (edu.institution ?? "").trim()]
        .filter(Boolean)
        .join(" — ");
      if (head) {
        w.writeLines(head, { fontSize: 11, bold: true, color: [15, 23, 42] });
      }
      if (range) {
        w.writeLines(range, { fontSize: 9.5, italic: true, color: [100, 116, 139], lineHeight: 13 });
      }
      if (edu.details?.trim()) {
        w.writeLines(edu.details, { fontSize: 10.5 });
      }
      if (idx < education.length - 1) w.addGap(8);
    });
  }

  const skills = (Array.isArray(cv?.skills) ? cv.skills : [])
    .map((s) => (typeof s === "string" ? s.trim() : ""))
    .filter(Boolean);
  if (skills.length > 0) {
    w.writeSectionHeading("Skills");
    w.writeLines(skills.join("  •  "), { fontSize: 10.5 });
  }

  const languages = (Array.isArray(cv?.languages) ? cv.languages : []).filter(
    (l) => Boolean(l) && (l.language ?? "").trim(),
  );
  if (languages.length > 0) {
    w.writeSectionHeading("Languages");
    w.writeLines(
      languages
        .map((l) => `${(l.language ?? "").trim()}${l.cefr ? ` (${l.cefr})` : ""}`)
        .join("  •  "),
      { fontSize: 10.5 },
    );
  }

  const additional = (Array.isArray(cv?.additional) ? cv.additional : [])
    .map((entry) => (entry ? formatAdditionalEntry(entry) : null))
    .filter((item): item is { header: string; detail?: string } => item !== null);
  if (additional.length > 0) {
    w.writeSectionHeading("Additional");
    additional.forEach((item, idx) => {
      w.writeLines(item.header, { fontSize: 10.5, bold: true, color: [15, 23, 42] });
      if (item.detail) {
        w.writeLines(item.detail, { fontSize: 10 });
      }
      if (idx < additional.length - 1) w.addGap(6);
    });
  }

  doc.save(sanitizeFilename(fileName || name, "cv"));
}

/**
 * Exports a plain-text document (such as a motivation letter) with a title heading to a PDF download.
 * Used by both P3 (Letter Assistant) and P4 (Workspace).
 */
export function exportTextToPdf(title: string, text: string): void {
  const safeText = typeof text === "string" ? text : "";
  if (!safeText.trim()) return;

  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const w = createWriter(doc);

  const heading = (title ?? "").trim() || "Document";
  w.writeLines(heading, { fontSize: 16, bold: true, color: [15, 23, 42], lineHeight: 22 });
  w.addGap(10);

  const paragraphs = safeText.replace(/\r\n/g, "\n").split("\n");
  for (const para of paragraphs) {
    if (!para.trim()) {
      w.addGap(10);
    } else {
      w.writeLines(para, { fontSize: 11, lineHeight: 16 });
    }
  }

  doc.save(sanitizeFilename(heading, "document"));
}
