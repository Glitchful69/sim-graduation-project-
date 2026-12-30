// OWNER: P3. Request/response contracts for /api/ai/{explain,letter,review}.
// Shared by the API routes (validation) and the P3 modules (typed calls). Safe on client and server.
import { z } from "zod";
import { DOC_TYPES, FIELDS, OPPORTUNITY_TYPES, REQUIREMENT_STATUSES, TARGET_LEVELS, TIERS, type DocType, type Tier } from "@/lib/enums";

// ---- Limits (minimal data + length caps) ----
export const MAX_REVIEW_CHARS = 15_000; // V1.1 baseline: review text is capped at 15,000 chars before sending to AI
export const MAX_ANSWER_CHARS = 1500; // per letter answer
export const MAX_LETTER_CHARS = 10_000; // generated/edited letter text

export const AI_REVIEW_ONLY_MESSAGE = "AI review is only available for CVs and motivation letters";
export const REVIEWABLE_DOC_TYPES = ["cv", "motivation_letter"] as const satisfies readonly DocType[];
export type ReviewableDocType = (typeof REVIEWABLE_DOC_TYPES)[number];
export function isReviewable(t: DocType): t is ReviewableDocType {
  return (REVIEWABLE_DOC_TYPES as readonly DocType[]).includes(t);
}

/** Every error response from the AI routes has this shape. */
export interface AiErrorBody {
  error: string;
  code: "unauthorized" | "invalid_request" | "not_reviewable" | "quota_exceeded" | "ai_failed" | "server_error";
}

// ---- POST /api/ai/explain ----
// Minimal data: requirement labels and statuses only. The student's own values
// (grade, nationality, languages) are never sent for an explanation.
export const explainRequestSchema = z.object({
  opportunity: z.object({
    title: z.string().trim().min(1).max(200),
    organization: z.string().trim().max(200),
    type: z.enum(OPPORTUNITY_TYPES),
    academic_level: z.enum(TARGET_LEVELS),
    field: z.enum(FIELDS),
  }),
  tier: z.enum(TIERS),
  results: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(200),
        status: z.enum(REQUIREMENT_STATUSES),
      }),
    )
    .min(1)
    .max(20),
});
export type ExplainRequest = z.infer<typeof explainRequestSchema>;
export interface ExplainResponse {
  explanation: string;
  tier: Tier; // echoed unchanged: the AI never changes the tier
  source: "ai" | "template";
}

// ---- POST /api/ai/letter ----
const answer = z.string().max(MAX_ANSWER_CHARS, `Each answer can be at most ${MAX_ANSWER_CHARS} characters.`);
export const letterRequestSchema = z.object({
  field: z.enum(FIELDS),
  full_name: z.string().trim().max(120).optional(),
  answers: z.object({
    q1: answer,
    q2: answer,
    q3: answer.optional(),
    q4: answer,
    q5: answer,
    q6: answer,
    q7: answer,
    q8: answer,
    q9: answer,
    q5_abroad: answer.optional(),
    free_text: answer.optional(),
  }),
});
export type LetterRequest = z.infer<typeof letterRequestSchema>;
export const LETTER_TONES = ["academic_formal", "enthusiastic_driven", "concise_direct"] as const;
export type LetterTone = (typeof LETTER_TONES)[number];
export const LETTER_TONE_LABELS: Record<LetterTone, string> = {
  academic_formal: "Academic & Formal",
  enthusiastic_driven: "Enthusiastic & Driven",
  concise_direct: "Concise & Direct",
};

export const tailoredLetterRequestSchema = z.object({
  mode: z.literal("tailored"),
  tone: z.enum(LETTER_TONES).default("academic_formal"),
  opportunity: z.object({
    id: z.string().trim().min(1).max(100).optional(),
    title: z.string().trim().min(1, "Please select an opportunity.").max(240),
    organization: z.string().trim().min(1).max(240),
    type: z.enum(OPPORTUNITY_TYPES),
    academic_level: z.enum(TARGET_LEVELS),
    field: z.enum(FIELDS),
    country: z.string().trim().max(120).optional(),
    deadline: z.string().trim().max(40).optional(),
    requirements: z.array(z.string().trim().min(1).max(300)).max(20).optional(),
    preferred_qualifications: z.array(z.string().trim().min(1).max(400)).max(15).optional(),
  }),
  profile: z.object({
    full_name: z.string().trim().max(120).optional(),
    university: z.string().trim().max(160).optional(),
    major: z.string().trim().max(160).optional(),
    gpa: z.string().trim().max(60).optional(),
    current_level: z.string().trim().max(80).optional(),
    target_level: z.string().trim().max(80).optional(),
    nationality: z.string().trim().max(100).optional(),
    languages: z.array(z.string().trim().min(1).max(120)).max(15).optional(),
    skills: z.array(z.string().trim().min(1).max(100)).max(40).optional(),
    experiences: z.array(z.string().trim().min(1).max(400)).max(15).optional(),
    career_objective: z.string().trim().max(MAX_ANSWER_CHARS).optional(),
  }),
  personal_highlight: z.string().trim().max(MAX_ANSWER_CHARS).optional(),
});
export type TailoredLetterRequest = z.infer<typeof tailoredLetterRequestSchema>;

export const letterApiRequestSchema = z.union([tailoredLetterRequestSchema, letterRequestSchema]);
export type LetterApiRequest = z.infer<typeof letterApiRequestSchema>;

export interface LetterResponse {
  text: string;
  demo: boolean; // true when AI_MODE=mock (canned letter)
}

// ---- POST /api/ai/review ----
export const reviewRequestSchema = z.object({
  doc_type: z.enum(DOC_TYPES),
  // Clients truncate to MAX_REVIEW_CHARS; the server re-truncates. The larger bound only rejects abuse.
  text: z.string().trim().min(1, "This document has no readable text to review.").max(MAX_REVIEW_CHARS * 5),
});
export type ReviewRequest = z.infer<typeof reviewRequestSchema>;

export interface ReviewResult {
  essential_changes: string[]; // at most 5
  strengths: string[]; // 2–3
  missing_information: string[];
  no_changes_needed: boolean;
}
export interface ReviewResponse extends ReviewResult {
  demo: boolean; // true when AI_MODE=mock ("Demo simulation")
  truncated: boolean; // true when only the first MAX_REVIEW_CHARS characters were reviewed
}

export function truncateForReview(text: string): { text: string; truncated: boolean } {
  const clean = text.trim();
  return clean.length > MAX_REVIEW_CHARS
    ? { text: clean.slice(0, MAX_REVIEW_CHARS), truncated: true }
    : { text: clean, truncated: false };
}
