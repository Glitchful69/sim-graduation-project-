import type { CefrLevel, CvAdditionalType, DocSource, DocType, Field } from "@/lib/enums";
import type { ISODate, ISODateTime, UUID } from "./db";

export interface ApplicationPackage {
  id: UUID;
  user_id: UUID;
  name: string;
  opportunity_id: UUID | null;
  created_at: ISODateTime;
  updated_at: ISODateTime;
}

export interface CvAdditionalEntry {
  type: CvAdditionalType;
  title?: string; // not used by 'reference'
  date?: ISODate | string;
  description?: string;
  // reference only:
  name?: string;
  role?: string;
  organization?: string;
}

export interface CvContent {
  personal: { full_name: string; email: string; phone?: string; location?: string; summary?: string };
  education: { institution: string; degree: string; start_date?: string; end_date?: string; details?: string }[];
  experience: { title: string; organization: string; start_date?: string; end_date?: string; description?: string }[];
  skills: string[];
  languages: { language: string; cefr: CefrLevel }[];
  additional: CvAdditionalEntry[];
}

export interface LetterContent {
  field: Field;
  answers: Record<string, string>; // q1..q9
  text: string;
}

export interface Document {
  id: UUID;
  user_id: UUID;
  package_id: UUID | null;
  doc_type: DocType;
  source: DocSource;
  title: string;
  storage_path: string | null;
  file_size: number | null;
  extracted_text: string | null;
  content: CvContent | LetterContent | null;
  created_at: ISODateTime;
  updated_at: ISODateTime;
}

export interface NewPackageInput {
  name: string;
  opportunity_id?: UUID | null;
}
export interface UploadPdfInput {
  doc_type: DocType;
  title?: string;
  package_id?: UUID | null;
  extracted_text?: string | null;
}
export interface SaveGeneratedInput {
  id?: UUID; // pass to update an existing generated doc
  doc_type: "cv" | "motivation_letter";
  title: string;
  content: CvContent | LetterContent;
  package_id?: UUID | null;
}
