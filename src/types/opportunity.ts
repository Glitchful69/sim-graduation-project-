import type { CefrLevel, DocType, EducationLevel, Field, OpportunityType, TargetLevel } from "@/lib/enums";
import type { ISODate, ISODateTime, UUID } from "./db";

export type Requirement =
  | { kind: "min_grade"; value: number; scale: number }
  | { kind: "language"; language: string; min_cefr: CefrLevel }
  | { kind: "nationality"; allowed: string[] }
  | { kind: "current_level"; allowed: EducationLevel[] };

export interface Opportunity {
  id: UUID;
  type: OpportunityType;
  title: string;
  organization: string;
  academic_level: TargetLevel;
  field: Field;
  deadline: ISODate;
  mandatory_requirements: Requirement[];
  required_documents: DocType[];
  preferred_qualifications: unknown[]; // stored only, unused in Phase 1
  official_url: string;
  created_at: ISODateTime;
}

export interface SavedOpportunity {
  user_id: UUID;
  opportunity_id: UUID;
  created_at: ISODateTime;
}
