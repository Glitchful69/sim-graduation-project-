// OWNER: P3. Deterministic text used when AI_MODE=mock and as the fallback when the AI fails.
// Pure functions: built only from the request data, never inventing facts.
import { FIELD_LABELS, OPPORTUNITY_TYPE_LABELS, TARGET_LEVEL_LABELS, TIER_LABELS } from "@/lib/enums";
import type { ExplainRequest, LetterRequest, ReviewableDocType, ReviewResult, TailoredLetterRequest } from "./ai-contracts";

const joinList = (items: string[]) =>
  items.length <= 1 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

/** Trim, collapse line breaks, and make sure the text ends with sentence punctuation. */
function sentence(text: string | undefined): string {
  const t = (text ?? "")
    .replace(/([.!?])\s*\n+\s*/g, "$1 ") // a line that already ends a sentence: just join
    .replace(/\s*\n+\s*/g, "; ")
    .replace(/\s+/g, " ")
    .trim();
  if (!t) return "";
  return /[.!?]$/.test(t) ? t : `${t}.`;
}

// ---------------------------------------------------------------------------
// Compatibility explanation (template)
// ---------------------------------------------------------------------------

export function explainTemplate(req: ExplainRequest): string {
  const title = `"${req.opportunity.title}"`;
  const by = (s: "met" | "not_met" | "unknown") => req.results.filter((r) => r.status === s).map((r) => r.label);
  const met = by("met");
  const notMet = by("not_met");
  const unknown = by("unknown");
  const parts: string[] = [];

  if (req.tier === "eligible") {
    parts.push(`You meet every requirement SIMS can check for ${title}, so it is marked ${TIER_LABELS.eligible}.`);
    parts.push("Before applying, confirm the details on the official page, since organizations can have extra conditions.");
  } else if (req.tier === "needs_info") {
    parts.push(`${title} is marked ${TIER_LABELS.needs_info}: nothing checked so far rules you out, but some requirements can't be confirmed yet.`);
    if (met.length) parts.push(`You already meet: ${joinList(met)}.`);
    parts.push(`Still to confirm: ${joinList(unknown)}. Add or check this information in your profile and the result will update.`);
  } else {
    parts.push(`${title} is marked ${TIER_LABELS.not_compatible} because at least one requirement is not met: ${joinList(notMet)}.`);
    if (met.length) parts.push(`You do meet: ${joinList(met)}.`);
    if (unknown.length) parts.push(`SIMS also couldn't confirm: ${joinList(unknown)}.`);
    parts.push("You may want to focus on other opportunities that fit your profile.");
  }
  return parts.join(" ");
}

// ---------------------------------------------------------------------------
// Motivation letter (canned demo letter for AI_MODE=mock)
// ---------------------------------------------------------------------------

export function demoLetter(req: LetterRequest): string {
  const a = req.answers;
  const field = FIELD_LABELS[req.field];
  const fieldPart = [a.q7, a.q8, a.q9].map(sentence).filter(Boolean).join(" ");
  const body = [
    "Dear Selection Committee,",
    `I am writing to express my sincere interest in this opportunity. ${sentence(a.q5)}`,
    `${sentence(a.q1)} ${sentence(a.q4)}`,
    `${sentence(a.q2)} ${sentence(a.q3)}`,
    fieldPart ? `My interest in ${field} is reflected in my experience. ${fieldPart}` : "",
    `${sentence(a.q6)} ${sentence(a.q5_abroad)} ${sentence(a.free_text)}`,
    "Thank you for considering my application. I would welcome the opportunity to contribute and to keep learning, and I look forward to hearing from you.",
  ]
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  const name = req.full_name?.trim();
  return [...body, name ? `Sincerely,\n${name}` : "Sincerely,"].join("\n\n");
}

export function demoTailoredLetter(req: TailoredLetterRequest): string {
  const o = req.opportunity;
  const p = req.profile;
  const name = p.full_name?.trim() || "[Your Full Name]";
  const university = p.university?.trim() || "[Your University]";
  const major = p.major?.trim() || "[Your Major]";
  const gpa = p.gpa?.trim();
  const oppType = OPPORTUNITY_TYPE_LABELS[o.type].toLowerCase();
  const targetLevel = TARGET_LEVEL_LABELS[o.academic_level];
  const oppField = FIELD_LABELS[o.field];
  const locationPhrase = o.country && o.country !== "Global / Multiple" ? ` in ${o.country}` : "";

  const openingByTone = {
    academic_formal: `I am writing to formally submit my application for the ${o.title} offered by ${o.organization}${locationPhrase}. As a candidate pursuing ${targetLevel} opportunities in ${oppField}, I am drawn to the academic rigor and mission of this ${oppType}.`,
    enthusiastic_driven: `I am excited to apply for the ${o.title} with ${o.organization}${locationPhrase}! This ${oppType} aligns closely with my drive to grow in ${oppField} and contribute meaningfully at the ${targetLevel} level.`,
    concise_direct: `I am applying for the ${o.title} at ${o.organization}${locationPhrase}. My academic background and practical skills align directly with this ${targetLevel} ${oppType} in ${oppField}.`,
  }[req.tone];

  const academicBits = [
    `I am studying ${major} at ${university}${gpa ? `, maintaining a grade average of ${gpa}` : ""}.`,
    p.languages?.length ? `My language profile includes ${joinList(p.languages)}.` : "",
  ]
    .filter(Boolean)
    .join(" ");

  const experienceBits = [
    p.experiences?.length
      ? `My relevant background includes ${sentence(p.experiences.slice(0, 3).join("; "))}`
      : "Through [Relevant Project or Experience], I have built practical problem-solving habits relevant to this program.",
    p.skills?.length ? `Key skills I bring include ${joinList(p.skills.slice(0, 8))}.` : "",
  ]
    .filter(Boolean)
    .join(" ");

  const highlightParagraph = req.personal_highlight?.trim()
    ? `${sentence(req.personal_highlight)} ${o.requirements?.length ? `I have reviewed the key requirements for ${o.title} and prepared my profile accordingly.` : ""}`.trim()
    : p.career_objective?.trim()
      ? `${sentence(p.career_objective)} Participating in ${o.title} represents a focused step toward this objective.`
      : `I am particularly motivated by ${o.title} because of [Specific Reason You Chose This Program] and how it supports my goals in ${oppField}.`;

  const closingByTone = {
    academic_formal: `Thank you for your time and careful consideration of my application to ${o.title}. I would be honored to contribute to ${o.organization} and look forward to the possibility of joining your cohort.`,
    enthusiastic_driven: `Thank you for considering my application. I would be thrilled to bring my energy and commitment to ${o.title} at ${o.organization}, and I look forward to hearing from you.`,
    concise_direct: `Thank you for reviewing my application for ${o.title}. I look forward to the opportunity to contribute to ${o.organization}.`,
  }[req.tone];

  return [
    `Dear ${o.organization} Selection Committee,`,
    openingByTone,
    academicBits,
    experienceBits,
    highlightParagraph,
    closingByTone,
    `Sincerely,\n${name}`,
  ]
    .map((paragraph) => paragraph.replace(/\s+\n/g, "\n").trim())
    .filter(Boolean)
    .join("\n\n");
}

// ---------------------------------------------------------------------------
// Review (simulated output for AI_MODE=mock)
// ---------------------------------------------------------------------------

export function demoReview(docType: ReviewableDocType): ReviewResult {
  if (docType === "cv") {
    return {
      essential_changes: [
        "Add a two-line profile summary at the top that states the degree or role you are applying for.",
        "Start each experience entry with an action verb and describe what you achieved, not only your duties.",
        "Show your education with dates and your grade average so reviewers can find them quickly.",
      ],
      strengths: [
        "Your skills are listed clearly and are easy to scan.",
        "Each experience entry names the organization and the dates.",
      ],
      missing_information: [
        "Language test results (for example IELTS or TOEFL scores), if you have them.",
        "Links to projects or a portfolio, if available.",
      ],
      no_changes_needed: false,
    };
  }
  return {
    essential_changes: [
      "Name the specific opportunity in the first paragraph so the reader immediately knows what you are applying for.",
      "Replace general statements about being motivated with one concrete example from your experience.",
      "End with a short closing paragraph that connects the opportunity to your career goal.",
    ],
    strengths: [
      "The letter has a clear, logical order from background to goals.",
      "Your interest in your field comes across as genuine.",
    ],
    missing_information: ["How this opportunity fits your long-term plan after you finish it."],
    no_changes_needed: false,
  };
}
