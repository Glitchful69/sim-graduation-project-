import { getCompatibilityResults } from "@/modules/compatibility/api";
import type { CompatibilityResult, Opportunity, Profile } from "@/types";

export function getCompatibilityResultsSafe(
  profile: Profile | null,
  opportunities: Opportunity[],
): CompatibilityResult[] {
  return getCompatibilityResults(profile, opportunities);
}
