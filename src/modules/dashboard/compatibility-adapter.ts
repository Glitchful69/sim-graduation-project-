import { CEFR_LEVELS, type RequirementStatus, type Tier } from "@/lib/enums";
import { todayISO } from "@/lib/utils";
import type { CompatibilityResult, Opportunity, Profile, Requirement, RequirementResult } from "@/types";

function evalRequirement(profile: Profile | null, req: Requirement): RequirementResult {
  if (!profile) {
    return { requirement: req, status: "unknown", message: "Profile not completed yet." };
  }

  switch (req.kind) {
    case "min_grade": {
      if (profile.grade_avg === null || profile.grade_scale === null) {
        return { requirement: req, status: "unknown", message: "Grade average or scale missing." };
      }
      if (profile.grade_scale !== req.scale) {
        return {
          requirement: req,
          status: "unknown",
          message: `Requires scale ${req.scale} (profile uses ${profile.grade_scale}).`,
        };
      }
      const met = profile.grade_avg >= req.value;
      return {
        requirement: req,
        status: met ? "met" : "not_met",
        message: met
          ? `Grade ${profile.grade_avg}/${profile.grade_scale} meets ${req.value}/${req.scale}.`
          : `Requires at least ${req.value}/${req.scale}.`,
      };
    }

    case "language": {
      const match = profile.languages.find(
        (l) => l.language.trim().toLowerCase() === req.language.trim().toLowerCase(),
      );
      if (!match) {
        return {
          requirement: req,
          status: "unknown",
          message: `No ${req.language} proficiency listed in profile.`,
        };
      }
      const haveIdx = CEFR_LEVELS.indexOf(match.cefr);
      const needIdx = CEFR_LEVELS.indexOf(req.min_cefr);
      const met = haveIdx >= needIdx;
      return {
        requirement: req,
        status: met ? "met" : "not_met",
        message: met
          ? `${req.language} ${match.cefr} meets ${req.min_cefr}.`
          : `${req.language} ${match.cefr} is below ${req.min_cefr}.`,
      };
    }

    case "nationality": {
      const nat = profile.nationality?.trim();
      if (!nat) {
        return { requirement: req, status: "unknown", message: "Nationality missing in profile." };
      }
      const met = req.allowed.some((item) => item.trim().toLowerCase() === nat.toLowerCase());
      return {
        requirement: req,
        status: met ? "met" : "not_met",
        message: met ? "Nationality eligible." : "Nationality not in eligible list.",
      };
    }

    case "current_level": {
      if (!profile.current_level) {
        return { requirement: req, status: "unknown", message: "Current education level missing." };
      }
      const met = req.allowed.includes(profile.current_level);
      return {
        requirement: req,
        status: met ? "met" : "not_met",
        message: met ? "Current education level meets requirement." : "Current education level not eligible.",
      };
    }
  }
}

function computeCompatibilityFallback(profile: Profile | null, opportunities: Opportunity[]): CompatibilityResult[] {
  const today = todayISO();

  return opportunities
    .filter((opp) => opp.deadline >= today)
    .map((opp) => {
      const results: RequirementResult[] = [];

      const levelStatus: RequirementStatus = !profile?.target_level
        ? "unknown"
        : profile.target_level === opp.academic_level
          ? "met"
          : "not_met";
      results.push({
        requirement: { kind: "academic_level" },
        status: levelStatus,
        message:
          levelStatus === "met"
            ? "Target degree level matches."
            : levelStatus === "unknown"
              ? "Target degree level missing."
              : "Target degree level does not match.",
      });

      const fieldStatus: RequirementStatus = !profile?.intended_field
        ? "unknown"
        : opp.field === "general" || opp.field === profile.intended_field
          ? "met"
          : "not_met";
      results.push({
        requirement: { kind: "field" },
        status: fieldStatus,
        message:
          fieldStatus === "met"
            ? "Field of study matches."
            : fieldStatus === "unknown"
              ? "Intended field missing."
              : "Field of study does not match.",
      });

      for (const req of opp.mandatory_requirements) {
        results.push(evalRequirement(profile, req));
      }

      const hasNotMet = results.some((r) => r.status === "not_met");
      const hasUnknown = results.some((r) => r.status === "unknown");
      const tier: Tier = hasNotMet ? "not_compatible" : hasUnknown ? "needs_info" : "eligible";

      return {
        opportunity_id: opp.id,
        tier,
        results,
      };
    });
}

/**
 * TODO(P3): Replace this stub with:
 *   import { getCompatibilityResults } from "@/modules/compatibility/api";
 * once Person 3 ships src/modules/compatibility/api.ts.
 */
export function getCompatibilityResultsSafe(
  profile: Profile | null,
  opportunities: Opportunity[],
): CompatibilityResult[] {
  try {
    // TODO(P3): return getCompatibilityResults(profile, opportunities);
    return computeCompatibilityFallback(profile, opportunities);
  } catch {
    return computeCompatibilityFallback(profile, opportunities);
  }
}
