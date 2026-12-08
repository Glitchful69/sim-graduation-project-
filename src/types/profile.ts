import type { CefrLevel, EducationLevel, ExperienceType, Field, TargetLevel } from "@/lib/enums";
import type { ISODate, ISODateTime, UUID } from "./db";

export interface LanguageEntry {
  language: string;
  cefr: CefrLevel;
  test?: string; // e.g. IELTS
  score?: string; // e.g. "7.0"
}

export interface Experience {
  type: ExperienceType;
  title: string;
  organization: string;
  start_date?: ISODate;
  end_date?: ISODate; // empty = ongoing
  description?: string;
}

export interface Profile {
  id: UUID;
  full_name: string | null;
  email: string | null;
  nationality: string | null;
  current_level: EducationLevel | null;
  target_level: TargetLevel | null;
  intended_field: Field | null;
  grade_avg: number | null;
  grade_scale: number | null;
  languages: LanguageEntry[];
  skills: string[];
  experiences: Experience[];
  career_objective: string | null;
  preferred_countries: string[];
  created_at: ISODateTime;
  updated_at: ISODateTime;
}

export type ProfileInput = Partial<Omit<Profile, "id" | "created_at" | "updated_at">>;
