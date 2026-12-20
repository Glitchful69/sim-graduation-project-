// OWNER: P4. Live packages & documents repository backed by Supabase Postgres + Storage bucket 'documents'.
import type { DocSource, DocType } from "@/lib/enums";
import { MAX_PDF_BYTES } from "@/lib/p4/constants";
import { requireUserId } from "@/lib/session";
import { getSupabase } from "@/lib/supabase/client";
import { newId, nowISO } from "@/lib/utils";
import type { ApplicationPackage, CvContent, Document, LetterContent } from "@/types";
import type { PackagesRepo } from "./index";

const DOCUMENTS_BUCKET = "documents";

function normalizePackage(row: Record<string, unknown>): ApplicationPackage {
  return {
    id: String(row.id),
    user_id: String(row.user_id),
    name: String(row.name ?? ""),
    opportunity_id: (row.opportunity_id as string | null) ?? null,
    created_at: String(row.created_at ?? nowISO()),
    updated_at: String(row.updated_at ?? nowISO()),
  };
}

function normalizeDocument(row: Record<string, unknown>): Document {
  return {
    id: String(row.id),
    user_id: String(row.user_id),
    package_id: (row.package_id as string | null) ?? null,
    doc_type: row.doc_type as DocType,
    source: row.source as DocSource,
    title: String(row.title ?? ""),
    storage_path: (row.storage_path as string | null) ?? null,
    file_size:
      row.file_size !== null && row.file_size !== undefined ? Number(row.file_size) : null,
    extracted_text: (row.extracted_text as string | null) ?? null,
    content: (row.content as CvContent | LetterContent | null) ?? null,
    created_at: String(row.created_at ?? nowISO()),
    updated_at: String(row.updated_at ?? nowISO()),
  };
}

export const listPackages: PackagesRepo["listPackages"] = async () => {
  const userId = await requireUserId();
  const { data, error } = await getSupabase()
    .from("application_packages")
    .select("*")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });

  if (error) throw error;
  return (data ?? []).map((row) => normalizePackage(row as Record<string, unknown>));
};

export const createPackage: PackagesRepo["createPackage"] = async (input) => {
  const userId = await requireUserId();
  const name = input.name.trim();
  if (!name) throw new Error("Package name is required.");

  const { data, error } = await getSupabase()
    .from("application_packages")
    .insert({
      user_id: userId,
      name,
      opportunity_id: input.opportunity_id ?? null,
    })
    .select("*")
    .single();

  if (error) throw error;
  return normalizePackage(data as Record<string, unknown>);
};

export const addDocument: PackagesRepo["addDocument"] = async (documentId, packageId) => {
  const userId = await requireUserId();
  const now = nowISO();

  const { data, error } = await getSupabase()
    .from("documents")
    .update({ package_id: packageId, updated_at: now })
    .eq("id", documentId)
    .eq("user_id", userId)
    .select("*")
    .single();

  if (error) throw error;

  await getSupabase()
    .from("application_packages")
    .update({ updated_at: now })
    .eq("id", packageId)
    .eq("user_id", userId);

  return normalizeDocument(data as Record<string, unknown>);
};

export const listDocuments: PackagesRepo["listDocuments"] = async (filter) => {
  const userId = await requireUserId();
  let query = getSupabase()
    .from("documents")
    .select("*")
    .eq("user_id", userId);

  if (filter?.package_id === null) {
    query = query.is("package_id", null);
  } else if (filter?.package_id !== undefined) {
    query = query.eq("package_id", filter.package_id);
  }

  if (filter?.doc_type !== undefined) {
    query = query.eq("doc_type", filter.doc_type);
  }

  const { data, error } = await query.order("updated_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((row) => normalizeDocument(row as Record<string, unknown>));
};

export const uploadPdf: PackagesRepo["uploadPdf"] = async (file, meta) => {
  const userId = await requireUserId();
  if (file.type !== "application/pdf") {
    throw new Error("Only PDF files are supported.");
  }
  if (file.size > MAX_PDF_BYTES) {
    throw new Error("PDF file exceeds the 5 MB limit.");
  }

  const supabase = getSupabase();
  const storagePath = `${userId}/${newId()}.pdf`;

  const { error: uploadError } = await supabase.storage
    .from(DOCUMENTS_BUCKET)
    .upload(storagePath, file, {
      contentType: "application/pdf",
      upsert: false,
    });

  if (uploadError) throw uploadError;

  const { data, error: insertError } = await supabase
    .from("documents")
    .insert({
      user_id: userId,
      package_id: meta.package_id ?? null,
      doc_type: meta.doc_type,
      source: "uploaded",
      title: meta.title?.trim() || file.name,
      storage_path: storagePath,
      file_size: file.size,
      extracted_text: meta.extracted_text ?? null,
      content: null,
    })
    .select("*")
    .single();

  if (insertError) {
    await supabase.storage.from(DOCUMENTS_BUCKET).remove([storagePath]);
    throw insertError;
  }

  if (meta.package_id) {
    await supabase
      .from("application_packages")
      .update({ updated_at: nowISO() })
      .eq("id", meta.package_id)
      .eq("user_id", userId);
  }

  return normalizeDocument(data as Record<string, unknown>);
};

export const deleteDocument: PackagesRepo["deleteDocument"] = async (id) => {
  const userId = await requireUserId();
  const supabase = getSupabase();

  const { data: existing } = await supabase
    .from("documents")
    .select("storage_path")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();

  const { error } = await supabase
    .from("documents")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);

  if (error) throw error;

  const storagePath = (existing as { storage_path?: string | null } | null)?.storage_path;
  if (storagePath) {
    await supabase.storage.from(DOCUMENTS_BUCKET).remove([storagePath]);
  }
};

export const saveGenerated: PackagesRepo["saveGenerated"] = async (input) => {
  const userId = await requireUserId();
  const title = input.title.trim();
  if (!title) throw new Error("Document title is required.");

  const supabase = getSupabase();
  const now = nowISO();

  if (input.id) {
    const patch: Record<string, unknown> = {
      doc_type: input.doc_type,
      title,
      content: input.content,
      updated_at: now,
    };
    if (input.package_id !== undefined) {
      patch.package_id = input.package_id;
    }

    const { data, error } = await supabase
      .from("documents")
      .update(patch)
      .eq("id", input.id)
      .eq("user_id", userId)
      .select("*")
      .maybeSingle();

    if (error) throw error;
    if (data) {
      const normalized = normalizeDocument(data as Record<string, unknown>);
      if (normalized.package_id) {
        await supabase
          .from("application_packages")
          .update({ updated_at: now })
          .eq("id", normalized.package_id)
          .eq("user_id", userId);
      }
      return normalized;
    }
  }

  const { data, error } = await supabase
    .from("documents")
    .insert({
      user_id: userId,
      package_id: input.package_id ?? null,
      doc_type: input.doc_type,
      source: "generated",
      title,
      content: input.content,
    })
    .select("*")
    .single();

  if (error) throw error;

  const normalized = normalizeDocument(data as Record<string, unknown>);
  if (normalized.package_id) {
    await supabase
      .from("application_packages")
      .update({ updated_at: now })
      .eq("id", normalized.package_id)
      .eq("user_id", userId);
  }
  return normalized;
};
