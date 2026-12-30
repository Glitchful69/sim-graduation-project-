// OWNER: P3. Pure compatibility rules: no I/O, no React, no clock reads.
// "Today" is always passed in, so every function here can be unit-tested in isolation.
//
// Rules (CLAUDE.md):
// - Each requirement is met | not_met | unknown.
// - Missing profile data, or grade scales that can't be compared, mean `unknown`, never `not_met`.
// - Tier: eligible = all met · needs_info = no not_met and >=1 unknown · not_compatible = >=1 not_met.
// - academic_level is checked against target_level; field against intended_field.
// - No scores, weights or percentages, ever.
import {
  CEFR_LEVELS,
  DOC_TYPE_LABELS,
  EDUCATION_LEVEL_LABELS,
  FIELD_LABELS,
  TARGET_LEVEL_LABELS,
  TIERS,
  type DocType,
  type RequirementStatus,
  type Tier,
} from "@/lib/enums";
import type { CompatibilityResult, Opportunity, Profile, Requirement, RequirementResult } from "@/types";

export type CheckedRequirement = RequirementResult["requirement"];

interface Assessment {
  status: RequirementStatus;
  message: string;
}

const EPSILON = 1e-9;
const NO_PROFILE: Assessment = { status: "unknown", message: "Complete your profile to check this requirement." };

const normalize = (s: string) => s.trim().toLowerCase();
const isNumber = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n);
const met = (message: string): Assessment => ({ status: "met", message });
const notMet = (message: string): Assessment => ({ status: "not_met", message });
const unknown = (message: string): Assessment => ({ status: "unknown", message });

/** 4 -> "4.0", 3.25 -> "3.25", 75 -> "75". Keeps small GPA-style scales readable. */
export function formatGrade(n: number): string {
  return Number.isInteger(n) && n <= 10 ? n.toFixed(1) : String(n);
}

// ---------------------------------------------------------------------------
// Individual requirement checks
// ---------------------------------------------------------------------------

function assessMinGrade(p: Profile, req: Extract<Requirement, { kind: "min_grade" }>): Assessment {
  const { grade_avg: avg, grade_scale: scale } = p;
  if (!isNumber(req.value) || !isNumber(req.scale) || req.scale <= 0) {
    return unknown("This opportunity's grade requirement could not be read.");
  }
  const needed = `${formatGrade(req.value)}/${formatGrade(req.scale)}`;
  if (!isNumber(avg) || !isNumber(scale) || scale <= 0) {
    return unknown(`Requires at least ${needed}. Add your grade average and grade scale to your profile.`);
  }
  if (avg < 0 || avg > scale + EPSILON) {
    return unknown("Your grade average is outside your grade scale. Please check your profile.");
  }
  const yours = `${formatGrade(avg)}/${formatGrade(scale)}`;
  if (Math.abs(scale - req.scale) > EPSILON) {
    // Different scales are not linearly convertible (e.g. 100-point vs 4.0 GPA): never guess.
    return unknown(
      `Requires at least ${needed}, but your grade uses a different scale (${yours}), so it can't be compared automatically.`,
    );
  }
  return avg + EPSILON >= req.value
    ? met(`Your grade ${yours} meets the minimum of ${needed}.`)
    : notMet(`Requires at least ${needed}; your grade is ${yours}.`);
}

function assessLanguage(p: Profile, req: Extract<Requirement, { kind: "language" }>): Assessment {
  const matches = (p.languages ?? []).filter((l) => normalize(l.language ?? "") === normalize(req.language));
  if (matches.length === 0) {
    return unknown(`Requires ${req.language} at ${req.min_cefr} or above. Add ${req.language} to your profile languages.`);
  }
  const ranked = matches
    .map((entry) => ({ entry, index: CEFR_LEVELS.indexOf(entry.cefr) }))
    .filter((item) => item.index >= 0)
    .sort((a, b) => b.index - a.index);
  const need = CEFR_LEVELS.indexOf(req.min_cefr);
  if (ranked.length === 0 || need < 0) {
    return unknown(`Your ${req.language} level could not be compared with the required ${req.min_cefr}.`);
  }
  const best = ranked[0];
  return best.index >= need
    ? met(`Your ${req.language} level (${best.entry.cefr}) meets the required ${req.min_cefr}.`)
    : notMet(`Requires ${req.language} at ${req.min_cefr} or above; your level is ${best.entry.cefr}.`);
}

function assessNationality(p: Profile, req: Extract<Requirement, { kind: "nationality" }>): Assessment {
  const allowed = (req.allowed ?? []).filter((a) => a.trim());
  if (allowed.length === 0) return unknown("This opportunity's nationality requirement could not be read.");
  const nationality = p.nationality?.trim();
  if (!nationality) return unknown("Add your nationality to your profile to check this requirement.");
  return allowed.some((a) => normalize(a) === normalize(nationality))
    ? met(`Your nationality (${nationality}) is eligible.`)
    : notMet(`Open only to nationals of: ${allowed.join(", ")}.`);
}

function assessCurrentLevel(p: Profile, req: Extract<Requirement, { kind: "current_level" }>): Assessment {
  const allowed = req.allowed ?? [];
  if (allowed.length === 0) return unknown("This opportunity's education level requirement could not be read.");
  const labels = allowed.map((l) => EDUCATION_LEVEL_LABELS[l] ?? l).join(", ");
  if (!p.current_level) return unknown("Add your current education level to your profile.");
  return allowed.includes(p.current_level)
    ? met(`Your current level (${EDUCATION_LEVEL_LABELS[p.current_level]}) is accepted.`)
    : notMet(`Open only to applicants currently at: ${labels}.`);
}

function assessRequirement(profile: Profile | null, req: Requirement): Assessment {
  if (!profile) return NO_PROFILE;
  switch (req.kind) {
    case "min_grade":
      return assessMinGrade(profile, req);
    case "language":
      return assessLanguage(profile, req);
    case "nationality":
      return assessNationality(profile, req);
    case "current_level":
      return assessCurrentLevel(profile, req);
    default:
      // A requirement kind this version doesn't know: missing knowledge, so unknown (never not_met).
      return unknown("This requirement could not be checked automatically.");
  }
}

function assessAcademicLevel(profile: Profile | null, opp: Opportunity): Assessment {
  if (!profile) return NO_PROFILE;
  const level = TARGET_LEVEL_LABELS[opp.academic_level] ?? opp.academic_level;
  if (!profile.target_level) return unknown(`This is a ${level} opportunity. Add your target degree level to your profile.`);
  return profile.target_level === opp.academic_level
    ? met(`This is a ${level} opportunity, matching your target level.`)
    : notMet(`This is a ${level} opportunity; your target level is ${TARGET_LEVEL_LABELS[profile.target_level]}.`);
}

function assessField(profile: Profile | null, opp: Opportunity): Assessment {
  if (!profile) return NO_PROFILE;
  if (opp.field === "general") return met("Open to all fields of study.");
  const field = FIELD_LABELS[opp.field] ?? opp.field;
  if (!profile.intended_field) return unknown(`This opportunity is for ${field}. Add your intended field to your profile.`);
  return profile.intended_field === opp.field
    ? met(`Your intended field (${field}) matches.`)
    : notMet(`This opportunity is for ${field}; your intended field is ${FIELD_LABELS[profile.intended_field]}.`);
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export function evaluateRequirement(profile: Profile | null, req: Requirement): RequirementStatus {
  return assessRequirement(profile, req).status;
}

export function evaluateAcademicLevel(profile: Profile | null, opp: Opportunity): RequirementStatus {
  return assessAcademicLevel(profile, opp).status;
}

export function evaluateField(profile: Profile | null, opp: Opportunity): RequirementStatus {
  return assessField(profile, opp).status;
}

/** The 3-tier rule. An empty list counts as all met. */
export function tierFor(statuses: RequirementStatus[]): Tier {
  if (statuses.includes("not_met")) return "not_compatible";
  if (statuses.includes("unknown")) return "needs_info";
  return "eligible";
}

/** Academic level and field first, then each mandatory requirement in stored order. */
export function evaluateOpportunity(profile: Profile | null, opp: Opportunity): CompatibilityResult {
  const results: RequirementResult[] = [
    { requirement: { kind: "academic_level" }, ...assessAcademicLevel(profile, opp) },
    { requirement: { kind: "field" }, ...assessField(profile, opp) },
    ...(opp.mandatory_requirements ?? []).map((req) => ({ requirement: req, ...assessRequirement(profile, req) })),
  ];
  return { opportunity_id: opp.id, tier: tierFor(results.map((r) => r.status)), results };
}

/** The deadline day itself is still open. Dates are ISO YYYY-MM-DD, so string comparison is safe. */
export function isExpired(opp: Pick<Opportunity, "deadline">, today: string): boolean {
  return opp.deadline < today;
}

export function compareTierThenDeadline(
  a: { tier: Tier; deadline: string },
  b: { tier: Tier; deadline: string },
): number {
  return TIERS.indexOf(a.tier) - TIERS.indexOf(b.tier) || a.deadline.localeCompare(b.deadline);
}

/** Expired opportunities are excluded. Default order: tier, then nearest deadline. */
export function getCompatibilityResults(
  profile: Profile | null,
  opportunities: Opportunity[],
  today: string,
): CompatibilityResult[] {
  return opportunities
    .filter((opp) => !isExpired(opp, today))
    .map((opp) => ({ result: evaluateOpportunity(profile, opp), deadline: opp.deadline }))
    .sort((a, b) => compareTierThenDeadline({ tier: a.result.tier, deadline: a.deadline }, { tier: b.result.tier, deadline: b.deadline }))
    .map(({ result }) => result);
}

/** Short human label for a checked requirement, e.g. "English B2 or above". */
export function requirementLabel(req: CheckedRequirement, opp: Pick<Opportunity, "academic_level" | "field">): string {
  switch (req.kind) {
    case "academic_level":
      return `Academic level: ${TARGET_LEVEL_LABELS[opp.academic_level] ?? opp.academic_level}`;
    case "field":
      return `Field of study: ${FIELD_LABELS[opp.field] ?? opp.field}`;
    case "min_grade":
      return `Minimum grade: ${formatGrade(req.value)}/${formatGrade(req.scale)}`;
    case "language":
      return `${req.language} ${req.min_cefr} or above`;
    case "nationality":
      return "Nationality";
    case "current_level":
      return `Current level: ${req.allowed.map((l) => EDUCATION_LEVEL_LABELS[l] ?? l).join(" or ")}`;
    default:
      return "Requirement";
  }
}

// ---------------------------------------------------------------------------
// Required documents: rule-based check (no AI)
// ---------------------------------------------------------------------------

export interface RequiredDocumentsCheck {
  present: DocType[];
  missing: DocType[];
}

/** Which of an opportunity's required document types exist in a set of documents (e.g. one package). */
export function checkRequiredDocuments(
  requiredDocs: DocType[],
  documents: ReadonlyArray<{ doc_type: DocType }>,
): RequiredDocumentsCheck {
  const have = new Set(documents.map((d) => d.doc_type));
  const required = [...new Set(requiredDocs ?? [])];
  return {
    present: required.filter((t) => have.has(t)),
    missing: required.filter((t) => !have.has(t)),
  };
}

export function docTypeLabel(t: DocType): string {
  return DOC_TYPE_LABELS[t] ?? t;
}
