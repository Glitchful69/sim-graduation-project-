// OWNER: Person 1. Single source of truth for every fixed list. Never retype these inline.
// DB values must match schema.sql enums exactly.

export type Option<T extends string = string> = { value: T; label: string };
export function toOptions<T extends string>(labels: Record<T, string>): Option<T>[] {
  return (Object.keys(labels) as T[]).map((value) => ({ value, label: labels[value] }));
}

// ---- Education levels ----
export const EDUCATION_LEVELS = ["high_school", "bachelor", "master", "phd"] as const;
export type EducationLevel = (typeof EDUCATION_LEVELS)[number];
export const EDUCATION_LEVEL_LABELS: Record<EducationLevel, string> = {
  high_school: "High school",
  bachelor: "Bachelor's",
  master: "Master's",
  phd: "PhD",
};

export const TARGET_LEVELS = ["bachelor", "master", "phd"] as const; // no high_school
export type TargetLevel = (typeof TARGET_LEVELS)[number];
export const TARGET_LEVEL_LABELS: Record<TargetLevel, string> = {
  bachelor: "Bachelor's",
  master: "Master's",
  phd: "PhD",
};

// ---- Field of study: the ONLY list (profile, letter, opportunities) ----
export const FIELDS = [
  "computer_science",
  "engineering",
  "business",
  "medicine",
  "natural_sciences",
  "social_sciences_humanities",
  "general",
] as const;
export type Field = (typeof FIELDS)[number];
export const FIELD_LABELS: Record<Field, string> = {
  computer_science: "Computer Science",
  engineering: "Engineering",
  business: "Business",
  medicine: "Medicine",
  natural_sciences: "Natural Sciences",
  social_sciences_humanities: "Social Sciences & Humanities",
  general: "General / Other",
};

// ---- Opportunities ----
export const OPPORTUNITY_TYPES = ["scholarship", "internship"] as const;
export type OpportunityType = (typeof OPPORTUNITY_TYPES)[number];
export const OPPORTUNITY_TYPE_LABELS: Record<OpportunityType, string> = {
  scholarship: "Scholarship",
  internship: "Internship",
};

// ---- Languages ----
export const CEFR_LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;
export type CefrLevel = (typeof CEFR_LEVELS)[number];

// ---- Experiences (stored lowercase in JSONB) ----
export const EXPERIENCE_TYPES = ["employment", "internship", "research", "volunteering"] as const;
export type ExperienceType = (typeof EXPERIENCE_TYPES)[number];
export const EXPERIENCE_TYPE_LABELS: Record<ExperienceType, string> = {
  employment: "Employment",
  internship: "Internship",
  research: "Research",
  volunteering: "Volunteering",
};

// ---- Documents ----
export const DOC_TYPES = [
  "cv",
  "motivation_letter",
  "transcript",
  "recommendation_letter",
  "passport",
  "language_certificate",
  "other",
] as const;
export type DocType = (typeof DOC_TYPES)[number];
export const DOC_TYPE_LABELS: Record<DocType, string> = {
  cv: "CV",
  motivation_letter: "Motivation letter",
  transcript: "Transcript",
  recommendation_letter: "Recommendation letter",
  passport: "Passport",
  language_certificate: "Language certificate",
  other: "Other",
};
export const DOC_SOURCES = ["uploaded", "generated"] as const;
export type DocSource = (typeof DOC_SOURCES)[number];

// ---- CV "Additional" section entry types ----
export const CV_ADDITIONAL_TYPES = ["certificate", "achievement", "reference", "other"] as const;
export type CvAdditionalType = (typeof CV_ADDITIONAL_TYPES)[number];
export const CV_ADDITIONAL_TYPE_LABELS: Record<CvAdditionalType, string> = {
  certificate: "Certificate",
  achievement: "Achievement",
  reference: "Reference",
  other: "Other",
};

// ---- Tracker: the 8 statuses (flow: Preparing → Submitted → Under review → Interview → Accepted / Rejected / Waitlisted / Withdrawn)
export const TRACKER_STATUSES = [
  "preparing",
  "submitted",
  "under_review",
  "interview",
  "accepted",
  "rejected",
  "waitlisted",
  "withdrawn",
] as const;
export type TrackerStatus = (typeof TRACKER_STATUSES)[number];
export const TRACKER_STATUS_LABELS: Record<TrackerStatus, string> = {
  preparing: "Preparing",
  submitted: "Submitted",
  under_review: "Under review",
  interview: "Interview",
  accepted: "Accepted",
  rejected: "Rejected",
  waitlisted: "Waitlisted",
  withdrawn: "Withdrawn",
};

export const EVENT_TYPES = ["interview", "follow_up"] as const;
export type EventType = (typeof EVENT_TYPES)[number];
export const EVENT_TYPE_LABELS: Record<EventType, string> = {
  interview: "Interview",
  follow_up: "Follow-up",
};

// ---- Compatibility: exactly 3 tiers (tier sort order = array order) ----
export const TIERS = ["eligible", "needs_info", "not_compatible"] as const;
export type Tier = (typeof TIERS)[number];
export const TIER_LABELS: Record<Tier, string> = {
  eligible: "Eligible",
  needs_info: "Needs more information",
  not_compatible: "Not Compatible",
};

export const REQUIREMENT_STATUSES = ["met", "not_met", "unknown"] as const;
export type RequirementStatus = (typeof REQUIREMENT_STATUSES)[number];
