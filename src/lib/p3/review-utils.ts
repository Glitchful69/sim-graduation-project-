// OWNER: P3. Pure helpers for the AI review route: data minimisation and output validation.
import type { ReviewResult } from "./ai-contracts";

const EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
// Phone-like runs. Only replaced on a single line when they contain 9+ digits, so dates and year ranges stay intact.
const PHONE_LIKE = /\+?\d[\d \t().-]{7,}\d/g;

/** Removes e-mail addresses and phone numbers before text is sent to the AI (minimal data). */
export function redactContactDetails(text: string): string {
  return text
    .replace(EMAIL, "[email removed]")
    .replace(PHONE_LIKE, (m) => ((m.match(/\d/g)?.length ?? 0) >= 9 ? "[phone removed]" : m));
}

function stringList(value: unknown, max: number): string[] | null {
  if (!Array.isArray(value)) return null;
  return value
    .filter((v): v is string => typeof v === "string")
    .map((v) => v.trim())
    .filter(Boolean)
    .slice(0, max);
}

/**
 * Validates and caps the model's JSON: <=5 essential changes, <=3 strengths, <=5 missing items.
 * no_changes_needed is derived from the list so the two can never contradict each other.
 * Returns null when the shape is unusable (the route then reports an error and the UI offers a retry).
 */
export function normalizeReview(raw: unknown): ReviewResult | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const essential = stringList(r.essential_changes, 5);
  const strengths = stringList(r.strengths, 3);
  const missing = stringList(r.missing_information ?? [], 5);
  if (!essential || !strengths || !missing) return null;
  return {
    essential_changes: essential,
    strengths,
    missing_information: missing,
    no_changes_needed: essential.length === 0,
  };
}
