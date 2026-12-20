// OWNER: P3. Letter Assistant questions (DRAFT: the team should review the wording).
// 6 general questions (q1–q6) + 3 field-specific questions (q7–q9) = 9 questions,
// plus 1 optional free-text box. No country-specific questions.
import { EDUCATION_LEVEL_LABELS, EXPERIENCE_TYPE_LABELS, FIELD_LABELS, TARGET_LEVEL_LABELS, type Field } from "@/lib/enums";
import type { Profile } from "@/types";
import { formatGrade } from "./eligibility";

export const GENERAL_KEYS = ["q1", "q2", "q3", "q4", "q5", "q6"] as const;
export const FIELD_KEYS = ["q7", "q8", "q9"] as const;
export const QUESTION_KEYS = [...GENERAL_KEYS, ...FIELD_KEYS] as const;
export type QuestionKey = (typeof QUESTION_KEYS)[number];

/** Extra answer keys stored next to q1–q9 in LetterContent.answers. */
export const ABROAD_KEY = "q5_abroad";
export const FREE_TEXT_KEY = "free_text";

export interface LetterQuestion {
  key: QuestionKey;
  label: string;
  help?: string;
  placeholder?: string;
  optional?: boolean;
}

export const GENERAL_QUESTIONS: LetterQuestion[] = [
  {
    key: "q1",
    label: "What is your academic background?",
    help: "Your current studies, degree level you are aiming for, and your grades. Pre-filled from your profile.",
  },
  {
    key: "q2",
    label: "What relevant experience and skills do you have?",
    help: "Work, internships, research or volunteering, and the skills you used. Pre-filled from your profile.",
  },
  {
    key: "q3",
    label: "Is there an achievement or project you are especially proud of?",
    help: "An award, a project, a competition, or something you built or led.",
    optional: true,
  },
  {
    key: "q4",
    label: "Why did you choose this field?",
    help: "What first got you interested, and what keeps you motivated.",
  },
  {
    key: "q5",
    label: "Why are you applying to this opportunity?",
    help: "Name the scholarship or internship and explain why it fits you and your plans.",
  },
  {
    key: "q6",
    label: "What do you want to achieve after completing it?",
    help: "Your short- and long-term goals, and how this opportunity helps you reach them.",
  },
];

/** Optional sub-prompt shown under q5. Generic on purpose: never about a specific country. */
export const ABROAD_SUB_PROMPT = {
  toggleLabel: "This opportunity involves studying or working abroad",
  label: "Why do you want to study or work abroad? (optional)",
  placeholder: "e.g. to experience a different academic culture and build an international network",
};

export const FREE_TEXT_PROMPT = {
  label: "Anything else you want the letter to mention? (optional)",
  placeholder: "e.g. a career change, a gap year, a personal circumstance you want to explain",
};

export const FIELD_QUESTIONS: Record<Field, LetterQuestion[]> = {
  computer_science: [
    { key: "q7", label: "Which programming languages, tools or technologies are you most comfortable with, and where did you use them?" },
    { key: "q8", label: "Describe a technical problem you solved. What was your approach and the result?" },
    { key: "q9", label: "Which area of computing interests you most (e.g. AI, security, software engineering), and why?" },
  ],
  engineering: [
    { key: "q7", label: "Describe an engineering project or design you worked on and your role in it." },
    { key: "q8", label: "What hands-on, lab or teamwork experience do you have?" },
    { key: "q9", label: "Which engineering challenge would you like to help solve, and why?" },
  ],
  business: [
    { key: "q7", label: "Describe a time you showed leadership or initiative in a team or organization." },
    { key: "q8", label: "Give an example of how you used data or analysis to make a decision." },
    { key: "q9", label: "Which industry or business area do you want to work in, and why?" },
  ],
  medicine: [
    { key: "q7", label: "What clinical, healthcare or patient-facing experience do you have?" },
    { key: "q8", label: "Describe a moment that showed you the human or ethical side of healthcare." },
    { key: "q9", label: "Which medical area or specialty interests you most, and why?" },
  ],
  natural_sciences: [
    { key: "q7", label: "What laboratory or research experience do you have?" },
    { key: "q8", label: "Which scientific question or topic fascinates you, and why?" },
    { key: "q9", label: "Which methods, instruments or tools have you worked with?" },
  ],
  social_sciences_humanities: [
    { key: "q7", label: "Describe a research, writing or analysis project you completed." },
    { key: "q8", label: "Which social or cultural issue matters most to you, and why?" },
    { key: "q9", label: "Which theories, methods or perspectives shape how you approach your subject?" },
  ],
  general: [
    { key: "q7", label: "Which of your skills would transfer well to this opportunity?" },
    { key: "q8", label: "Describe a challenge you overcame and what you learned from it." },
    { key: "q9", label: "How do you contribute to the communities you are part of?" },
  ],
};

export function questionsFor(field: Field): LetterQuestion[] {
  return [...GENERAL_QUESTIONS, ...FIELD_QUESTIONS[field]];
}

export function requiredKeys(field: Field): QuestionKey[] {
  return questionsFor(field)
    .filter((q) => !q.optional)
    .map((q) => q.key);
}

/** Starting answers for q1 and q2, built only from facts in the profile (nothing invented). */
export function prefillFromProfile(profile: Profile | null): Partial<Record<QuestionKey, string>> {
  if (!profile) return {};
  const q1: string[] = [];
  if (profile.current_level) q1.push(`Current education level: ${EDUCATION_LEVEL_LABELS[profile.current_level]}.`);
  if (profile.target_level || profile.intended_field) {
    const level = profile.target_level ? `${TARGET_LEVEL_LABELS[profile.target_level]} degree` : "degree";
    const field = profile.intended_field ? ` in ${FIELD_LABELS[profile.intended_field]}` : "";
    q1.push(`I want to pursue a ${level}${field}.`);
  }
  if (profile.grade_avg !== null && profile.grade_scale !== null) {
    q1.push(`My grade average is ${formatGrade(profile.grade_avg)}/${formatGrade(profile.grade_scale)}.`);
  }

  const q2: string[] = (profile.experiences ?? []).map((e) => {
    const dates = e.start_date ? ` (${e.start_date.slice(0, 7)} – ${e.end_date ? e.end_date.slice(0, 7) : "present"})` : "";
    const what = e.description?.trim() ? `: ${e.description.trim()}` : "";
    return `${EXPERIENCE_TYPE_LABELS[e.type] ?? e.type}, ${e.title} at ${e.organization}${dates}${what}`;
  });
  if (profile.skills?.length) q2.push(`Skills: ${profile.skills.join(", ")}.`);

  const out: Partial<Record<QuestionKey, string>> = {};
  if (q1.length) out.q1 = q1.join(" ");
  if (q2.length) out.q2 = q2.join("\n");
  return out;
}
