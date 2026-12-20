// OWNER: P4. Mock packages & documents repository backed by mock-store and seed/documents.ts.
import { createMockStore } from "@/lib/mock-store";
import { MAX_PDF_BYTES } from "@/lib/p4/constants";
import { requireUserId } from "@/lib/session";
import { newId, nowISO } from "@/lib/utils";
import { SEED_DOCUMENTS, SEED_PACKAGES } from "@/seed/documents";
import type { ApplicationPackage, Document } from "@/types";
import type { PackagesRepo } from "./index";

const packagesStore = createMockStore<ApplicationPackage[]>("packages", () =>
  structuredClone(SEED_PACKAGES),
);
const documentsStore = createMockStore<Document[]>("documents", () =>
  structuredClone(SEED_DOCUMENTS),
);

export const listPackages: PackagesRepo["listPackages"] = async () => {
  const userId = await requireUserId();
  return packagesStore
    .get()
    .filter((pkg) => pkg.user_id === userId)
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at));
};

export const createPackage: PackagesRepo["createPackage"] = async (input) => {
  const userId = await requireUserId();
  const name = input.name.trim();
  if (!name) throw new Error("Package name is required.");

  const now = nowISO();
  const pkg: ApplicationPackage = {
    id: newId(),
    user_id: userId,
    name,
    opportunity_id: input.opportunity_id ?? null,
    created_at: now,
    updated_at: now,
  };

  packagesStore.update((items) => [pkg, ...items]);
  return structuredClone(pkg);
};

export const addDocument: PackagesRepo["addDocument"] = async (documentId, packageId) => {
  const userId = await requireUserId();
  const pkg = packagesStore
    .get()
    .find((p) => p.id === packageId && p.user_id === userId);
  if (!pkg) throw new Error("Target application package not found.");

  const now = nowISO();
  let updatedDoc: Document | null = null;

  documentsStore.update((items) =>
    items.map((doc) => {
      if (doc.id === documentId && doc.user_id === userId) {
        updatedDoc = { ...doc, package_id: packageId, updated_at: now };
        return updatedDoc;
      }
      return doc;
    }),
  );

  if (!updatedDoc) throw new Error("Document not found.");

  packagesStore.update((items) =>
    items.map((p) => (p.id === packageId ? { ...p, updated_at: now } : p)),
  );

  return structuredClone(updatedDoc);
};

export const listDocuments: PackagesRepo["listDocuments"] = async (filter) => {
  const userId = await requireUserId();
  return documentsStore
    .get()
    .filter((doc) => {
      if (doc.user_id !== userId) return false;
      if (filter?.package_id !== undefined && doc.package_id !== filter.package_id) {
        return false;
      }
      if (filter?.doc_type !== undefined && doc.doc_type !== filter.doc_type) {
        return false;
      }
      return true;
    })
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at));
};

export const uploadPdf: PackagesRepo["uploadPdf"] = async (file, meta) => {
  const userId = await requireUserId();
  if (file.type !== "application/pdf") {
    throw new Error("Only PDF files are supported.");
  }
  if (file.size > MAX_PDF_BYTES) {
    throw new Error("PDF file exceeds the 5 MB limit.");
  }

  const now = nowISO();
  const doc: Document = {
    id: newId(),
    user_id: userId,
    package_id: meta.package_id ?? null,
    doc_type: meta.doc_type,
    source: "uploaded",
    title: meta.title?.trim() || file.name,
    storage_path: `${userId}/${newId()}.pdf`,
    file_size: file.size,
    extracted_text: meta.extracted_text ?? null,
    content: null,
    created_at: now,
    updated_at: now,
  };

  documentsStore.update((items) => [doc, ...items]);
  if (doc.package_id) {
    packagesStore.update((items) =>
      items.map((p) => (p.id === doc.package_id ? { ...p, updated_at: now } : p)),
    );
  }
  return structuredClone(doc);
};

export const deleteDocument: PackagesRepo["deleteDocument"] = async (id) => {
  const userId = await requireUserId();
  documentsStore.update((items) =>
    items.filter((doc) => !(doc.id === id && doc.user_id === userId)),
  );
};

export const saveGenerated: PackagesRepo["saveGenerated"] = async (input) => {
  const userId = await requireUserId();
  const title = input.title.trim();
  if (!title) throw new Error("Document title is required.");

  const now = nowISO();
  let saved: Document | null = null;

  if (input.id) {
    documentsStore.update((items) =>
      items.map((doc) => {
        if (doc.id === input.id && doc.user_id === userId) {
          saved = {
            ...doc,
            doc_type: input.doc_type,
            title,
            content: structuredClone(input.content),
            package_id:
              input.package_id !== undefined ? input.package_id : doc.package_id,
            updated_at: now,
          };
          return saved;
        }
        return doc;
      }),
    );
  }

  if (!saved) {
    saved = {
      id: input.id ?? newId(),
      user_id: userId,
      package_id: input.package_id ?? null,
      doc_type: input.doc_type,
      source: "generated",
      title,
      storage_path: null,
      file_size: null,
      extracted_text: null,
      content: structuredClone(input.content),
      created_at: now,
      updated_at: now,
    };
    documentsStore.update((items) => [saved!, ...items]);
  }

  if (saved.package_id) {
    packagesStore.update((items) =>
      items.map((p) => (p.id === saved!.package_id ? { ...p, updated_at: now } : p)),
    );
  }

  return structuredClone(saved);
};
