import type { Profile } from "@/types";

export interface ProfileCompleteness {
  percentage: number;
  isRequiredComplete: boolean;
  missingRequired: string[];
  missingOptional: string[];
  completedCount: number;
  totalCount: number;
}

/**
 * Pure completeness calculator shared between the Profile page and Dashboard.
 * Required items account for 60% (5 items x 12%), optional sections for 40% (5 items x 8%).
 */
export function computeProfileCompleteness(profile: Profile | null): ProfileCompleteness {
  const missingRequired: string[] = [];
  const missingOptional: string[] = [];

  if (!profile) {
    return {
      percentage: 0,
      isRequiredComplete: false,
      missingRequired: [
        "Nationality",
        "Current education level",
        "Target education level",
        "Intended field of study",
        "Grade average & scale",
      ],
      missingOptional: [
        "Languages",
        "Skills",
        "Experiences",
        "Career objective",
        "Preferred countries",
      ],
      completedCount: 0,
      totalCount: 10,
    };
  }

  const hasNationality = Boolean(profile.nationality?.trim());
  const hasCurrentLevel = profile.current_level !== null;
  const hasTargetLevel = profile.target_level !== null;
  const hasIntendedField = profile.intended_field !== null;
  const hasGrades =
    profile.grade_avg !== null &&
    profile.grade_scale !== null &&
    Number.isFinite(profile.grade_avg) &&
    Number.isFinite(profile.grade_scale) &&
    profile.grade_scale > 0 &&
    profile.grade_avg >= 0 &&
    profile.grade_avg <= profile.grade_scale;

  if (!hasNationality) missingRequired.push("Nationality");
  if (!hasCurrentLevel) missingRequired.push("Current education level");
  if (!hasTargetLevel) missingRequired.push("Target education level");
  if (!hasIntendedField) missingRequired.push("Intended field of study");
  if (!hasGrades) missingRequired.push("Grade average & scale");

  const hasLanguages =
    Array.isArray(profile.languages) && profile.languages.some((l) => Boolean(l?.language?.trim()));
  const hasSkills =
    Array.isArray(profile.skills) && profile.skills.some((s) => typeof s === "string" && Boolean(s.trim()));
  const hasExperiences =
    Array.isArray(profile.experiences) &&
    profile.experiences.some((e) => Boolean(e?.title?.trim() || e?.organization?.trim()));
  const hasObjective = Boolean(profile.career_objective?.trim());
  const hasCountries =
    Array.isArray(profile.preferred_countries) &&
    profile.preferred_countries.some((c) => typeof c === "string" && Boolean(c.trim()));

  if (!hasLanguages) missingOptional.push("Languages");
  if (!hasSkills) missingOptional.push("Skills");
  if (!hasExperiences) missingOptional.push("Experiences");
  if (!hasObjective) missingOptional.push("Career objective");
  if (!hasCountries) missingOptional.push("Preferred countries");

  const requiredDone = 5 - missingRequired.length;
  const optionalDone = 5 - missingOptional.length;
  const percentage = requiredDone * 12 + optionalDone * 8;

  return {
    percentage,
    isRequiredComplete: missingRequired.length === 0,
    missingRequired,
    missingOptional,
    completedCount: requiredDone + optionalDone,
    totalCount: 10,
  };
}
