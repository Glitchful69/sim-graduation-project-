import type { RequirementStatus, Tier } from "@/lib/enums";
import type { UUID } from "./db";
import type { Requirement } from "./opportunity";

// Shared contract between P3 (engine) and P2 (dashboard).
export interface RequirementResult {
  requirement: Requirement | { kind: "academic_level" | "field" };
  status: RequirementStatus;
  message: string;
}

export interface CompatibilityResult {
  opportunity_id: UUID;
  tier: Tier;
  results: RequirementResult[];
}
