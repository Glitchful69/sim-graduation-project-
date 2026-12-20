// OWNER: P3. Turns a stored document into the plain text sent for AI review.
// Minimal data: names, e-mail, phone, location and reference names are left out of generated CVs.
import { CV_ADDITIONAL_TYPE_LABELS } from "@/lib/enums";
import type { CvContent, Document, LetterContent } from "@/types";

const range = (start?: string, end?: string) =>
  start || end ? ` (${start || "?"} – ${end || "present"})` : "";

function cvToText(cv: CvContent | null): string | null {
  if (!cv || typeof cv !== "object") return null;
  const out: string[] = [];
  const section = (title: string, lines: string[]) => {
    if (lines.length) out.push(`${title}\n${lines.join("\n")}`);
  };

  section("PROFILE SUMMARY", cv.personal?.summary?.trim() ? [cv.personal.summary.trim()] : []);
  section(
    "EDUCATION",
    (cv.education ?? []).map((e) =>
      [`- ${[e.degree, e.institution].filter(Boolean).join(", ")}${range(e.start_date, e.end_date)}`, e.details?.trim() && `  ${e.details.trim()}`]
        .filter(Boolean)
        .join("\n"),
    ),
  );
  section(
    "EXPERIENCE",
    (cv.experience ?? []).map((e) =>
      [`- ${[e.title, e.organization].filter(Boolean).join(", ")}${range(e.start_date, e.end_date)}`, e.description?.trim() && `  ${e.description.trim()}`]
        .filter(Boolean)
        .join("\n"),
    ),
  );
  section("SKILLS", cv.skills?.length ? [cv.skills.join(", ")] : []);
  section("LANGUAGES", cv.languages?.length ? [cv.languages.map((l) => `${l.language} (${l.cefr})`).join(", ")] : []);
  section(
    "ADDITIONAL",
    (cv.additional ?? []).map((a) => {
      const label = CV_ADDITIONAL_TYPE_LABELS[a.type] ?? "Other";
      if (a.type === "reference") {
        return `- ${label}: ${[a.role, a.organization].filter(Boolean).join(", ") || "provided"} (name omitted)`;
      }
      const date = a.date ? ` (${a.date})` : "";
      const desc = a.description?.trim() ? `: ${a.description.trim()}` : "";
      return `- ${label}: ${a.title ?? ""}${date}${desc}`;
    }),
  );
  const text = out.join("\n\n").trim();
  return text || null;
}

/** Plain text to review, or null when the document has no readable text. */
export function documentReviewText(doc: Document): string | null {
  if (doc.source === "generated" && doc.content) {
    if (doc.doc_type === "motivation_letter") {
      const text = (doc.content as LetterContent).text?.trim();
      if (text) return text;
    }
    if (doc.doc_type === "cv") {
      const text = cvToText(doc.content as CvContent);
      if (text) return text;
    }
  }
  // Uploaded PDFs (and anything else): text extracted at upload time.
  return doc.extracted_text?.trim() || null;
}
