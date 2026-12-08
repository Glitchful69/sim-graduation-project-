// OWNER: P4. STUB from Person 1: replace each function with a real implementation.
// Must return exactly the shapes declared in ./index.ts.
import { notImplemented } from "@/lib/utils";
import type { PackagesRepo } from "./index";

export const listPackages: PackagesRepo["listPackages"] = () => notImplemented("packages.listPackages (supabase)");
export const createPackage: PackagesRepo["createPackage"] = () => notImplemented("packages.createPackage (supabase)");
export const addDocument: PackagesRepo["addDocument"] = () => notImplemented("packages.addDocument (supabase)");
export const listDocuments: PackagesRepo["listDocuments"] = () => notImplemented("packages.listDocuments (supabase)");
export const uploadPdf: PackagesRepo["uploadPdf"] = () => notImplemented("packages.uploadPdf (supabase)");
export const deleteDocument: PackagesRepo["deleteDocument"] = () => notImplemented("packages.deleteDocument (supabase)");
export const saveGenerated: PackagesRepo["saveGenerated"] = () => notImplemented("packages.saveGenerated (supabase)");
