// OWNER: P4. Local adapter for P3's checkRequiredDocuments(@/lib/p3/eligibility).
import { DOC_TYPE_LABELS, type DocType } from "@/lib/enums";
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

/**
 * TODO(P3): Replace this local stub with:
 *   import { checkRequiredDocuments } from "@/lib/p3/eligibility";
 * once Person 3 ships src/lib/p3/eligibility.ts.
 */
export function checkRequiredDocuments(
  requiredDocuments: DocType[],
  packageDocuments: Document[],
): RequiredDocumentsCheckSummary {
  const uniqueRequired = Array.from(new Set(requiredDocuments));
  const items: RequiredDocumentCheckItem[] = uniqueRequired.map((docType) => {
    const matchingDocs = packageDocuments.filter((d) => d.doc_type === docType);
    return {
      docType,
      label: DOC_TYPE_LABELS[docType],
      present: matchingDocs.length > 0,
      matchingDocs,
    };
  });

  const presentCount = items.filter((item) => item.present).length;
  return {
    items,
    presentCount,
    totalCount: items.length,
    isComplete: items.length > 0 && presentCount === items.length,
  };
}
