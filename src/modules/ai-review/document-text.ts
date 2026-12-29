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
    (cv.education ?? [])
      .filter((e) => e.degree?.trim() || e.institution?.trim() || e.details?.trim())
      .map((e) =>
        [
          `- ${[e.degree?.trim(), e.institution?.trim()].filter(Boolean).join(", ")}${range(e.start_date, e.end_date)}`,
          e.details?.trim() && `  ${e.details.trim()}`,
        ]
          .filter(Boolean)
          .join("\n"),
      ),
  );
  section(
    "EXPERIENCE",
    (cv.experience ?? [])
      .filter((e) => e.title?.trim() || e.organization?.trim() || e.description?.trim())
      .map((e) =>
        [
          `- ${[e.title?.trim(), e.organization?.trim()].filter(Boolean).join(", ")}${range(e.start_date, e.end_date)}`,
          e.description?.trim() && `  ${e.description.trim()}`,
        ]
          .filter(Boolean)
          .join("\n"),
      ),
  );
  const skills = (cv.skills ?? []).map((s) => s.trim()).filter(Boolean);
  section("SKILLS", skills.length ? [skills.join(", ")] : []);
  const languages = (cv.languages ?? []).filter((l) => l.language?.trim());
  section("LANGUAGES", languages.length ? [languages.map((l) => `${l.language.trim()} (${l.cefr})`).join(", ")] : []);
  section(
    "ADDITIONAL",
    (cv.additional ?? [])
      .map((a) => {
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
