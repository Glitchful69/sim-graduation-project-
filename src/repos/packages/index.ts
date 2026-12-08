// OWNER: P4. The interface below is the contract; do not change signatures without telling the team.
// Components import ONLY from "@/repos/packages". The mode switch lives here.
import type * as T from "@/types";
import type { DocType } from "@/lib/enums";
import { isLive } from "@/lib/data-mode";
import * as mock from "./mock";
import * as live from "./supabase";

export interface PackagesRepo {
  listPackages(): Promise<T.ApplicationPackage[]>;
  createPackage(input: T.NewPackageInput): Promise<T.ApplicationPackage>;
  addDocument(documentId: string, packageId: string): Promise<T.Document>;  // attach an existing document to a package
  listDocuments(filter?: { package_id?: string | null; doc_type?: DocType }): Promise<T.Document[]>;
  uploadPdf(file: File, meta: T.UploadPdfInput): Promise<T.Document>;
  deleteDocument(id: string): Promise<void>;
  saveGenerated(input: T.SaveGeneratedInput): Promise<T.Document>;  // create or update (input.id) a generated CV/letter
}

const impl: PackagesRepo = isLive ? live : mock;

export const listPackages: PackagesRepo["listPackages"] = (...args) => impl.listPackages(...args);
export const createPackage: PackagesRepo["createPackage"] = (...args) => impl.createPackage(...args);
export const addDocument: PackagesRepo["addDocument"] = (...args) => impl.addDocument(...args);
export const listDocuments: PackagesRepo["listDocuments"] = (...args) => impl.listDocuments(...args);
export const uploadPdf: PackagesRepo["uploadPdf"] = (...args) => impl.uploadPdf(...args);
export const deleteDocument: PackagesRepo["deleteDocument"] = (...args) => impl.deleteDocument(...args);
export const saveGenerated: PackagesRepo["saveGenerated"] = (...args) => impl.saveGenerated(...args);
