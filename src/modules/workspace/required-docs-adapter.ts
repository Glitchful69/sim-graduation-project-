// OWNER: P4. Adapter for P3's checkRequiredDocuments(@/lib/p3/eligibility).
import type { DocType } from "@/lib/enums";
import {
  checkRequiredDocuments as checkP3RequiredDocuments,
  docTypeLabel,
} from "@/lib/p3/eligibility";
import type { Document } from "@/types";

export interface RequiredDocumentCheckItem {
  docType: DocType;
  label: string;
  present: boolean;
  matchingDocs: Document[];
}

export interface RequiredDocumentsCheckSummary {
  items: RequiredDocumentCheckItem[];
  presentCount: number;
  totalCount: number;
  isComplete: boolean;
}

export function checkRequiredDocuments(
  requiredDocuments: DocType[],
  packageDocuments: Document[],
): RequiredDocumentsCheckSummary {
  const result = checkP3RequiredDocuments(requiredDocuments, packageDocuments);
  const presentSet = new Set(result.present);
  const uniqueRequired = Array.from(new Set(requiredDocuments));

  const items: RequiredDocumentCheckItem[] = uniqueRequired.map((docType) => ({
    docType,
    label: docTypeLabel(docType),
    present: presentSet.has(docType),
    matchingDocs: packageDocuments.filter((d) => d.doc_type === docType),
  }));

  return {
    items,
    presentCount: result.present.length,
    totalCount: items.length,
    isComplete: items.length > 0 && result.missing.length === 0,
  };
}
