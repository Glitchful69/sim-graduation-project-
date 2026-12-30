// OWNER: P3. Turns a stored document into the plain text sent for AI review.
// Minimal data: names, e-mail, phone, location and reference names are left out of generated CVs.
import { CV_ADDITIONAL_TYPE_LABELS } from "@/lib/enums";
import type { CvContent, Document, LetterContent } from "@/types";

export const MIN_REVIEW_CHARS = 30;

const range = (start?: string, end?: string) =>
  start || end ? ` (${start || "?"} – ${end || "present"})` : "";

function cvToText(cv: CvContent | null): string | null {
  if (!cv || typeof cv !== "object" || Array.isArray(cv)) return null;
  const out: string[] = [];
  const section = (title: string, lines: string[]) => {
    if (lines.length) out.push(`${title}\n${lines.join("\n")}`);
  };

  section("PROFILE SUMMARY", typeof cv.personal?.summary === "string" && cv.personal.summary.trim() ? [cv.personal.summary.trim()] : []);
  section(
    "EDUCATION",
    (Array.isArray(cv.education) ? cv.education : [])
      .filter((e) => Boolean(e) && ((e.degree ?? "").trim() || (e.institution ?? "").trim() || (e.details ?? "").trim()))
      .map((e) =>
        [
          `- ${[(e.degree ?? "").trim(), (e.institution ?? "").trim()].filter(Boolean).join(", ")}${range(e.start_date, e.end_date)}`,
          e.details?.trim() && `  ${e.details.trim()}`,
        ]
          .filter(Boolean)
          .join("\n"),
      ),
  );
  section(
    "EXPERIENCE",
    (Array.isArray(cv.experience) ? cv.experience : [])
      .filter((e) => Boolean(e) && ((e.title ?? "").trim() || (e.organization ?? "").trim() || (e.description ?? "").trim()))
      .map((e) =>
        [
          `- ${[(e.title ?? "").trim(), (e.organization ?? "").trim()].filter(Boolean).join(", ")}${range(e.start_date, e.end_date)}`,
          e.description?.trim() && `  ${e.description.trim()}`,
        ]
          .filter(Boolean)
          .join("\n"),
      ),
  );
  const skills = (Array.isArray(cv.skills) ? cv.skills : [])
    .map((s) => (typeof s === "string" ? s.trim() : ""))
    .filter(Boolean);
  section("SKILLS", skills.length ? [skills.join(", ")] : []);
  const languages = (Array.isArray(cv.languages) ? cv.languages : []).filter((l) => Boolean(l) && (l.language ?? "").trim());
  section(
    "LANGUAGES",
    languages.length ? [languages.map((l) => `${(l.language ?? "").trim()}${l.cefr ? ` (${l.cefr})` : ""}`).join(", ")] : [],
  );
  section(
    "ADDITIONAL",
    (Array.isArray(cv.additional) ? cv.additional : [])
      .map((a) => {
        if (!a) return null;
        const label = CV_ADDITIONAL_TYPE_LABELS[a.type] ?? "Other";
        if (a.type === "reference") {
          const refInfo = [a.role?.trim(), a.organization?.trim()].filter(Boolean).join(", ");
          if (!a.name?.trim() && !refInfo) return null;
          return `- ${label}: ${refInfo || "provided"} (name omitted)`;
        }
        const title = a.title?.trim() ?? "";
        const desc = a.description?.trim() ?? "";
        if (!title && !desc) return null;
        const date = a.date?.trim() ? ` (${a.date.trim()})` : "";
        return `- ${label}: ${title || "Entry"}${date}${desc ? `: ${desc}` : ""}`;
      })
      .filter((line): line is string => line !== null),
  );
  const text = out.join("\n\n").trim();
  return text || null;
}

/** Plain text to review, or null when the document has no readable text. */
export function documentReviewText(doc: Document): string | null {
  if (doc.source === "generated" && doc.content && typeof doc.content === "object" && !Array.isArray(doc.content)) {
    if (doc.doc_type === "motivation_letter") {
      const rawText = (doc.content as LetterContent).text;
      const text = typeof rawText === "string" ? rawText.trim() : "";
      if (text) return text;
    }
    if (doc.doc_type === "cv") {
      const text = cvToText(doc.content as CvContent);
      if (text) return text;
    }
  }
  // Uploaded PDFs (and anything else): text extracted at upload time.
  return typeof doc.extracted_text === "string" ? doc.extracted_text.trim() || null : null;
}
