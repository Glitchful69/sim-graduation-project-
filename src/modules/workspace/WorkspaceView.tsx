"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  FolderOpen,
  FolderPlus,
  Link2,
  PenLine,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import { Badge, Button, Card, EmptyState, Input, Select, Spinner } from "@/components/ui";
import { DOC_TYPES, DOC_TYPE_LABELS, toOptions, type DocType } from "@/lib/enums";
import { MAX_PDF_BYTES, MAX_PDF_MB } from "@/lib/p4/constants";
import { exportCvToPdf, exportTextToPdf } from "@/lib/p4/pdf-export";
import { listOpportunities } from "@/repos/opportunities";
import { addDocument, createPackage, deleteDocument, listDocuments, listPackages, uploadPdf } from "@/repos/packages";
import type { ApplicationPackage, CvContent, Document, LetterContent, Opportunity } from "@/types";
import { checkRequiredDocuments } from "./required-docs-adapter";

const DOC_TYPE_OPTIONS = toOptions(DOC_TYPE_LABELS);

function formatBytes(bytes: number | null): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isCvContent(content: Document["content"]): content is CvContent {
  if (!isRecord(content)) return false;
  return isRecord(content.personal);
}

function isLetterContent(content: Document["content"]): content is LetterContent {
  if (!isRecord(content) || "personal" in content) return false;
  return typeof content.text === "string";
}

export function WorkspaceView() {
  const [packages, setPackages] = useState<ApplicationPackage[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Create package form
  const [showCreatePkg, setShowCreatePkg] = useState(false);
  const [newPkgName, setNewPkgName] = useState("");
  const [newPkgOppId, setNewPkgOppId] = useState("");
  const [creatingPkg, setCreatingPkg] = useState(false);
  const [createPkgError, setCreatePkgError] = useState<string | null>(null);

  // Upload PDF form
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadDocType, setUploadDocType] = useState<DocType>("transcript");
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadTargetPkgId, setUploadTargetPkgId] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);

  // Attach existing document to active package
  const [attachDocId, setAttachDocId] = useState("");
  const [attaching, setAttaching] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Preview & deletion state
  const [previewDocId, setPreviewDocId] = useState<string | null>(null);
  const [deletingDocId, setDeletingDocId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [pkgs, docs, opps] = await Promise.all([
        listPackages(),
        listDocuments(),
        listOpportunities({ includeExpired: true }),
      ]);
      setPackages(pkgs);
      setDocuments(docs);
      setOpportunities(opps);
      setSelectedPackageId((prev) => {
        if (prev && pkgs.some((p) => p.id === prev)) return prev;
        return pkgs[0]?.id ?? null;
      });
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to load workspace data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    if (selectedPackageId) {
      setUploadTargetPkgId(selectedPackageId);
    }
  }, [selectedPackageId]);

  const opportunityMap = useMemo(
    () => new Map(opportunities.map((o) => [o.id, o])),
    [opportunities],
  );

  const selectedPackage = useMemo(
    () => packages.find((p) => p.id === selectedPackageId) ?? null,
    [packages, selectedPackageId],
  );

  const selectedOpportunity = useMemo(
    () => (selectedPackage?.opportunity_id ? opportunityMap.get(selectedPackage.opportunity_id) ?? null : null),
    [selectedPackage, opportunityMap],
  );

  const packageDocuments = useMemo(
    () => (selectedPackage ? documents.filter((d) => d.package_id === selectedPackage.id) : []),
    [documents, selectedPackage],
  );

  const unassignedDocuments = useMemo(
    () => documents.filter((d) => d.package_id === null),
    [documents],
  );

  const attachableDocuments = useMemo(() => {
    if (!selectedPackage) return [];
    return documents.filter((d) => d.package_id !== selectedPackage.id);
  }, [documents, selectedPackage]);

  const requiredSummary = useMemo(() => {
    if (!selectedOpportunity) return null;
    return checkRequiredDocuments(selectedOpportunity.required_documents, packageDocuments);
  }, [selectedOpportunity, packageDocuments]);

  const opportunityOptions = useMemo(
    () =>
      opportunities.map((o) => ({
        value: o.id,
        label: `${o.title} (${o.organization})`,
      })),
    [opportunities],
  );

  const packageSelectOptions = useMemo(
    () => [
      { value: "", label: "Unassigned (Workspace library)" },
      ...packages.map((p) => ({ value: p.id, label: p.name })),
    ],
    [packages],
  );

  const handleCreatePackage = async (e: FormEvent) => {
    e.preventDefault();
    setCreatePkgError(null);
    if (!newPkgName.trim()) {
      setCreatePkgError("Please enter a name for the application package.");
      return;
    }

    setCreatingPkg(true);
    try {
      const created = await createPackage({
        name: newPkgName.trim(),
        opportunity_id: newPkgOppId || null,
      });
      setPackages((prev) => [created, ...prev]);
      setSelectedPackageId(created.id);
      setNewPkgName("");
      setNewPkgOppId("");
      setShowCreatePkg(false);
    } catch (err) {
      setCreatePkgError(err instanceof Error ? err.message : "Could not create package.");
    } finally {
      setCreatingPkg(false);
    }
  };

  const handleFilePick = (file: File | null) => {
    setUploadError(null);
    setUploadNotice(null);
    if (!file) {
      setUploadFile(null);
      return;
    }

    const looksLikePdf =
      file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (!looksLikePdf || (file.type && file.type !== "application/pdf")) {
      setUploadFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setUploadError("Only PDF files are supported. Please select a valid .pdf file.");
      return;
    }

    if (file.size > MAX_PDF_BYTES) {
      setUploadFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setUploadError(
        `This file is ${formatBytes(file.size)}, which exceeds the ${MAX_PDF_MB} MB limit.`,
      );
      return;
    }

    setUploadFile(file);
    if (!uploadTitle.trim()) {
      setUploadTitle(file.name);
    }
  };

  const handleUploadSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setUploadError(null);
    setUploadNotice(null);

    if (!uploadFile) {
      setUploadError("Please choose a PDF file to upload.");
      return;
    }
    const hasPdfExtension = uploadFile.name.toLowerCase().endsWith(".pdf");
    const isAllowedMime =
      uploadFile.type === "application/pdf" || (uploadFile.type === "" && hasPdfExtension);
    if (!isAllowedMime) {
      setUploadError("Only PDF files are supported. Please select a valid .pdf file.");
      return;
    }
    if (uploadFile.size > MAX_PDF_BYTES) {
      setUploadError(`PDF file exceeds the ${MAX_PDF_MB} MB limit.`);
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", uploadFile);

      const res = await fetch("/api/pdf/extract", {
        method: "POST",
        body: formData,
      });

      const payload = (await res.json().catch(() => null)) as {
        ok: boolean;
        text?: string;
        reason?:
          | "unauthorized"
          | "not_pdf"
          | "too_large"
          | "scanned"
          | "password_protected"
          | "timeout"
          | "unreadable";
        message?: string;
      } | null;

      if (!res.ok || !payload?.ok) {
        if (payload?.reason === "scanned") {
          setUploadError("Please upload a text-based PDF.");
        } else if (payload?.reason === "too_large") {
          setUploadError(`PDF file exceeds the ${MAX_PDF_MB} MB limit.`);
        } else if (payload?.reason === "timeout" || res.status === 504) {
          setUploadError(
            payload?.message || "PDF text extraction timed out. Please try a smaller or simpler PDF.",
          );
        } else {
          setUploadError(payload?.message || "Only text-based PDF files are supported.");
        }
        return;
      }

      const fileToUpload =
        uploadFile.type === "application/pdf"
          ? uploadFile
          : new File([uploadFile], uploadFile.name, { type: "application/pdf" });

      const created = await uploadPdf(fileToUpload, {
        doc_type: uploadDocType,
        title: uploadTitle.trim() || uploadFile.name,
        package_id: uploadTargetPkgId || null,
        extracted_text: payload.text ?? null,
      });

      setDocuments((prev) => [created, ...prev]);
      setUploadFile(null);
      setUploadTitle("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      setUploadNotice(`Uploaded "${created.title}" successfully.`);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Failed to upload PDF.");
    } finally {
      setUploading(false);
    }
  };

  const handleAttachExisting = async () => {
    if (!selectedPackage || !attachDocId) return;
    setActionError(null);
    setAttaching(true);
    try {
      const updated = await addDocument(attachDocId, selectedPackage.id);
      setDocuments((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
      setAttachDocId("");
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Could not attach document.");
    } finally {
      setAttaching(false);
    }
  };

  const handleDeleteDoc = async (docId: string) => {
    setActionError(null);
    setDeletingDocId(docId);
    try {
      await deleteDocument(docId);
      setDocuments((prev) => prev.filter((d) => d.id !== docId));
      if (previewDocId === docId) setPreviewDocId(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to delete document.");
    } finally {
      setDeletingDocId(null);
    }
  };

  const handleExportDocument = (doc: Document) => {
    if (doc.source !== "generated") return;
    if (doc.doc_type === "cv" && isCvContent(doc.content)) {
      exportCvToPdf(doc.content, doc.title);
    } else if (doc.doc_type === "motivation_letter" && isLetterContent(doc.content)) {
      exportTextToPdf(doc.title, doc.content.text);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[45vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (loadError) {
    return (
      <Card className="mx-auto max-w-3xl space-y-3 border-red-200 bg-red-50">
        <div className="flex items-center gap-2 text-red-800">
          <AlertCircle size={18} />
          <h1 className="font-semibold">Unable to load workspace</h1>
        </div>
        <p className="text-sm text-red-700">{loadError}</p>
        <Button type="button" variant="secondary" onClick={loadData}>
          Retry
        </Button>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Applications</h1>
          <p className="mt-1 text-sm text-slate-600">
            Organize application packages, upload text-based PDFs (max {MAX_PDF_MB} MB), and attach generated CVs or letters.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/cv-builder"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            <FileText size={15} /> CV Builder
          </Link>
          <Button type="button" onClick={() => setShowCreatePkg((v) => !v)}>
            <FolderPlus size={16} /> New package
          </Button>
        </div>
      </div>

      {/* Create Package Drawer/Card */}
      {showCreatePkg && (
        <Card className="border-indigo-200 bg-indigo-50/30">
          <form onSubmit={handleCreatePackage} className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">Create application package</h2>
              <Button type="button" variant="ghost" onClick={() => setShowCreatePkg(false)}>
                Cancel
              </Button>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <Input
                label="Package name"
                placeholder="e.g. DAAD Master's Scholarship"
                value={newPkgName}
                onChange={(e) => setNewPkgName(e.target.value)}
                required
              />
              <Select
                label="Link to opportunity (optional)"
                placeholder="No linked opportunity"
                options={opportunityOptions}
                value={newPkgOppId}
                onChange={(e) => setNewPkgOppId(e.target.value)}
              />
            </div>
            {createPkgError && (
              <p className="text-sm text-red-600">{createPkgError}</p>
            )}
            <div className="flex justify-end">
              <Button type="submit" disabled={creatingPkg}>
                {creatingPkg ? <Spinner className="h-4 w-4 border-white/40 border-t-white" /> : <Plus size={15} />}
                Create package
              </Button>
            </div>
          </form>
        </Card>
      )}

      {actionError && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <AlertCircle size={16} />
          <span>{actionError}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Packages Sidebar */}
        <div className="space-y-3 lg:col-span-4">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Packages ({packages.length})
          </h2>

          {packages.length === 0 ? (
            <EmptyState
              title="No application packages yet"
              description="Create a package to bundle your CV, motivation letter, and supporting PDFs for an opportunity."
              action={
                <Button type="button" onClick={() => setShowCreatePkg(true)}>
                  <FolderPlus size={15} /> Create first package
                </Button>
              }
            />
          ) : (
            <div className="space-y-2.5">
              {packages.map((pkg) => {
                const opp = pkg.opportunity_id ? opportunityMap.get(pkg.opportunity_id) ?? null : null;
                const pkgDocs = documents.filter((d) => d.package_id === pkg.id);
                const reqSummary = opp
                  ? checkRequiredDocuments(opp.required_documents, pkgDocs)
                  : null;
                const active = pkg.id === selectedPackageId;

                return (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => setSelectedPackageId(pkg.id)}
                    className={`w-full rounded-xl border p-4 text-left transition ${
                      active
                        ? "border-indigo-500 bg-indigo-50/50 ring-1 ring-indigo-500"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <FolderOpen size={16} className={active ? "text-indigo-600" : "text-slate-400"} />
                        <span className="font-semibold text-slate-900">{pkg.name}</span>
                      </div>
                      <Badge tone="neutral">{pkgDocs.length} docs</Badge>
                    </div>
                    {opp && (
                      <p className="mt-1.5 text-xs text-slate-600">
                        {opp.organization} · Due {opp.deadline}
                      </p>
                    )}
                    {reqSummary && reqSummary.totalCount > 0 && (
                      <div className="mt-2.5">
                        <Badge tone={reqSummary.isComplete ? "green" : "amber"}>
                          {reqSummary.presentCount}/{reqSummary.totalCount} required docs
                        </Badge>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Main Workspace Panel */}
        <div className="space-y-6 lg:col-span-8">
          {selectedPackage ? (
            <>
              {/* Package Overview + Required Documents Checklist */}
              <Card className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">{selectedPackage.name}</h2>
                    {selectedOpportunity ? (
                      <p className="mt-0.5 text-sm text-slate-600">
                        Linked to <span className="font-medium text-slate-800">{selectedOpportunity.title}</span> ({selectedOpportunity.organization}) · Deadline {selectedOpportunity.deadline}
                      </p>
                    ) : (
                      <p className="mt-0.5 text-sm text-slate-500">
                        Not linked to a specific opportunity.
                      </p>
                    )}
                  </div>
                  {requiredSummary && requiredSummary.totalCount > 0 && (
                    <Badge tone={requiredSummary.isComplete ? "green" : "amber"}>
                      {requiredSummary.isComplete
                        ? "All required documents ready"
                        : `${requiredSummary.presentCount} of ${requiredSummary.totalCount} required`}
                    </Badge>
                  )}
                </div>

                {requiredSummary && requiredSummary.totalCount > 0 && (
                  <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                      Required Documents Checklist
                    </p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {requiredSummary.items.map((item) => (
                        <div
                          key={item.docType}
                          className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                        >
                          <div className="flex items-center gap-2">
                            {item.present ? (
                              <CheckCircle2 size={16} className="text-emerald-600" />
                            ) : (
                              <AlertCircle size={16} className="text-amber-600" />
                            )}
                            <span className="font-medium text-slate-800">{item.label}</span>
                          </div>
                          {item.present ? (
                            <Badge tone="green">Ready</Badge>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setUploadDocType(item.docType)}
                              className="text-xs font-medium text-indigo-600 hover:underline"
                            >
                              Upload
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Attach existing document (e.g., generated CV or letter) */}
                {attachableDocuments.length > 0 && (
                  <div className="flex flex-wrap items-end gap-3 border-t border-slate-100 pt-4">
                    <div className="min-w-0 flex-1 sm:min-w-[240px]">
                      <Select
                        label="Attach existing CV, letter, or document"
                        placeholder="Select a saved document..."
                        options={attachableDocuments.map((d) => ({
                          value: d.id,
                          label: `${d.title} (${DOC_TYPE_LABELS[d.doc_type]}${d.source === "generated" ? " · Created in SIMS" : ""})`,
                        }))}
                        value={attachDocId}
                        onChange={(e) => setAttachDocId(e.target.value)}
                      />
                    </div>
                    <Button
                      type="button"
                      variant="secondary"
                      disabled={!attachDocId || attaching}
                      onClick={handleAttachExisting}
                    >
                      <Link2 size={15} />
                      {attaching ? "Attaching..." : "Attach to package"}
                    </Button>
                  </div>
                )}
              </Card>

              {/* Package Documents List */}
              <Card className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-slate-900">
                    Documents in Package ({packageDocuments.length})
                  </h3>
                </div>

                {packageDocuments.length === 0 ? (
                  <EmptyState
                    title="No documents in this package yet"
                    description="Upload a PDF below or attach a saved CV or motivation letter from your workspace."
                  />
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {packageDocuments.map((doc) => (
                      <DocumentRow
                        key={doc.id}
                        doc={doc}
                        isPreviewOpen={previewDocId === doc.id}
                        isDeleting={deletingDocId === doc.id}
                        onTogglePreview={() =>
                          setPreviewDocId((prev) => (prev === doc.id ? null : doc.id))
                        }
                        onExport={() => handleExportDocument(doc)}
                        onDelete={() => handleDeleteDoc(doc.id)}
                      />
                    ))}
                  </ul>
                )}
              </Card>
            </>
          ) : (
            <Card>
              <EmptyState
                title="Select or create a package"
                description="Choose a package on the left to check required documents and manage files, or upload PDFs to your workspace library below."
              />
            </Card>
          )}

          {/* Upload PDF Card */}
          <Card className="space-y-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Upload PDF Document</h3>
              <p className="text-xs text-slate-500">
                Text-based PDF only, up to {MAX_PDF_MB} MB. Uploaded motivation letters are stored as read-only PDFs.
              </p>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Select
                  label="Document type"
                  options={DOC_TYPE_OPTIONS}
                  value={uploadDocType}
                  onChange={(e) => setUploadDocType(e.target.value as DocType)}
                />
                <Select
                  label="Destination"
                  options={packageSelectOptions}
                  value={uploadTargetPkgId}
                  onChange={(e) => setUploadTargetPkgId(e.target.value)}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Document title"
                  placeholder="e.g. Official_Transcript.pdf"
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                />
                <label className="block text-sm">
                  <span className="mb-1 block font-medium text-slate-700">PDF file</span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={(e) => handleFilePick(e.target.files?.[0] ?? null)}
                    className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-indigo-50 file:px-3 file:py-1 file:text-xs file:font-medium file:text-indigo-700 hover:file:bg-indigo-100"
                  />
                </label>
              </div>

              {uploadError && (
                <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  <AlertCircle size={16} />
                  <span>{uploadError}</span>
                </div>
              )}

              {uploadNotice && (
                <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                  <CheckCircle2 size={16} />
                  <span>{uploadNotice}</span>
                </div>
              )}

              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-slate-500">
                  {uploadFile
                    ? `Selected: ${uploadFile.name} (${formatBytes(uploadFile.size)})`
                    : `Allowed types: ${DOC_TYPES.map((t) => DOC_TYPE_LABELS[t]).join(", ")}`}
                </span>
                <Button type="submit" disabled={uploading}>
                  {uploading ? (
                    <>
                      <Spinner className="h-4 w-4 border-white/40 border-t-white" /> Extracting &amp; uploading...
                    </>
                  ) : (
                    <>
                      <Upload size={15} /> Upload PDF
                    </>
                  )}
                </Button>
              </div>
            </form>
          </Card>

          {/* Unassigned Workspace Documents */}
          <Card className="space-y-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Workspace Library (Unassigned Documents · {unassignedDocuments.length})
              </h3>
              <p className="text-xs text-slate-500">
                Documents saved in your workspace that are not currently attached to a package.
              </p>
            </div>

            {unassignedDocuments.length === 0 ? (
              <EmptyState
                title="No unassigned documents"
                description="Documents saved without a package appear here so you can attach them later."
              />
            ) : (
              <ul className="divide-y divide-slate-100">
                {unassignedDocuments.map((doc) => (
                  <DocumentRow
                    key={doc.id}
                    doc={doc}
                    isPreviewOpen={previewDocId === doc.id}
                    isDeleting={deletingDocId === doc.id}
                    onTogglePreview={() =>
                      setPreviewDocId((prev) => (prev === doc.id ? null : doc.id))
                    }
                    onExport={() => handleExportDocument(doc)}
                    onDelete={() => handleDeleteDoc(doc.id)}
                  />
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

function DocumentRow({
  doc,
  isPreviewOpen,
  isDeleting,
  onTogglePreview,
  onExport,
  onDelete,
}: {
  doc: Document;
  isPreviewOpen: boolean;
  isDeleting: boolean;
  onTogglePreview: () => void;
  onExport: () => void;
  onDelete: () => void;
}) {
  const canExport =
    doc.source === "generated" &&
    ((doc.doc_type === "cv" && isCvContent(doc.content)) ||
      (doc.doc_type === "motivation_letter" && isLetterContent(doc.content)));

  const previewText =
    doc.source === "uploaded"
      ? doc.extracted_text
      : isLetterContent(doc.content)
        ? doc.content.text
        : isCvContent(doc.content)
          ? `${doc.content.personal?.full_name?.trim() || "Untitled CV"} — ${
              Array.isArray(doc.content.experience) ? doc.content.experience.length : 0
            } experience, ${
              Array.isArray(doc.content.education) ? doc.content.education.length : 0
            } education, ${
              Array.isArray(doc.content.skills) ? doc.content.skills.length : 0
            } skills`
          : null;

  return (
    <li className="py-3 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="truncate font-medium text-slate-900">{doc.title}</span>
            <Badge tone="blue">{DOC_TYPE_LABELS[doc.doc_type]}</Badge>
            <Badge tone={doc.source === "generated" ? "green" : "neutral"}>
              {doc.source === "generated" ? "Created in SIMS" : "Uploaded PDF"}
            </Badge>
          </div>
          <p className="text-xs text-slate-500">
            Updated {formatDate(doc.updated_at)}
            {doc.file_size ? ` · ${formatBytes(doc.file_size)}` : ""}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {doc.source === "generated" && doc.doc_type === "cv" && (
            <Link
              href={`/cv-builder?id=${doc.id}`}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <PenLine size={13} /> Edit
            </Link>
          )}
          {canExport && (
            <Button type="button" variant="secondary" className="px-2.5 py-1.5 text-xs" onClick={onExport}>
              <Download size={13} /> PDF
            </Button>
          )}
          {previewText && (
            <Button
              type="button"
              variant="ghost"
              className="px-2.5 py-1.5 text-xs"
              onClick={onTogglePreview}
            >
              <Eye size={13} /> {isPreviewOpen ? "Hide" : "Preview"}
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            className="px-2.5 py-1.5 text-xs text-red-600 hover:bg-red-50 hover:text-red-700"
            disabled={isDeleting}
            onClick={onDelete}
          >
            {isDeleting ? <Spinner className="h-3.5 w-3.5" /> : <Trash2 size={13} />}
            Delete
          </Button>
        </div>
      </div>

      {isPreviewOpen && previewText && (
        <div className="mt-2.5 overflow-x-auto break-words rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs whitespace-pre-wrap text-slate-700">
          {previewText}
        </div>
      )}
    </li>
  );
}
