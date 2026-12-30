// OWNER: P3. Public API of the compatibility module. Other modules import from here
// (P2's dashboard uses getCompatibilityResults). KEEP THESE SIGNATURES STABLE.
import { todayISO } from "@/lib/utils";
import {
  checkRequiredDocuments as checkRequiredDocumentsRule,
  evaluateOpportunity,
  getCompatibilityResults as getCompatibilityResultsRule,
  type RequiredDocumentsCheck,
} from "@/lib/p3/eligibility";
import type { DocType } from "@/lib/enums";
import type { CompatibilityResult, Opportunity, Profile } from "@/types";

export type { RequiredDocumentsCheck };

/**
 * Compatibility for every opportunity (including expired), sorted by tier then nearest deadline.
 * A null profile yields "needs_info" results (nothing can be checked yet), never "not_compatible".
 */
export function getCompatibilityResults(profile: Profile | null, opportunities: Opportunity[]): CompatibilityResult[] {
  return getCompatibilityResultsRule(profile, opportunities, todayISO());
}

/** Compatibility for a single opportunity (expiry is not checked here). */
export function getCompatibilityResult(profile: Profile | null, opportunity: Opportunity): CompatibilityResult {
  return evaluateOpportunity(profile, opportunity);
}

/** Rule-based required-documents check: which required doc types are present / missing. */
export function checkRequiredDocuments(
  requiredDocs: DocType[],
  documents: ReadonlyArray<{ doc_type: DocType }>,
): RequiredDocumentsCheck {
  return checkRequiredDocumentsRule(requiredDocs, documents);
}
