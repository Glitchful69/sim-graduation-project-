// OWNER: P4. Workspace adapter delegating to P3's checkRequiredDocuments(@/lib/p3/eligibility).
import type { DocType } from "@/lib/enums";
import {
  checkRequiredDocuments as checkRequiredDocumentsCore,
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
  const safeRequired = Array.isArray(requiredDocuments) ? requiredDocuments : [];
  const safeDocs = Array.isArray(packageDocuments) ? packageDocuments : [];
  const { present, missing } = checkRequiredDocumentsCore(safeRequired, safeDocs);
  const presentSet = new Set(present);
  const uniqueRequired = Array.from(new Set(safeRequired));

  const items: RequiredDocumentCheckItem[] = uniqueRequired.map((docType) => ({
    docType,
    label: docTypeLabel(docType),
    present: presentSet.has(docType),
    matchingDocs: safeDocs.filter((d) => d.doc_type === docType),
  }));

  return {
    items,
    presentCount: present.length,
    totalCount: items.length,
    isComplete: items.length > 0 && missing.length === 0,
  };
}
