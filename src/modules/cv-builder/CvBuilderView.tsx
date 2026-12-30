"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FilePlus2,
  Plus,
  Save,
  Trash2,
  UserCheck,
} from "lucide-react";
import { Badge, Button, Card, EmptyState, Input, Select, Spinner } from "@/components/ui";
import {
  CEFR_LEVELS,
  CV_ADDITIONAL_TYPE_LABELS,
  EDUCATION_LEVEL_LABELS,
  FIELD_LABELS,
  toOptions,
  type CefrLevel,
  type CvAdditionalType,
} from "@/lib/enums";
import { exportCvToPdf } from "@/lib/p4/pdf-export";
import { deleteDocument, listDocuments, listPackages, saveGenerated } from "@/repos/packages";
import { getProfile } from "@/repos/profile";
import type { ApplicationPackage, CvAdditionalEntry, CvContent, Document } from "@/types";
import { CvPreview } from "./CvPreview";

const CEFR_OPTIONS = CEFR_LEVELS.map((level) => ({ value: level, label: level }));
const ADDITIONAL_TYPE_OPTIONS = toOptions(CV_ADDITIONAL_TYPE_LABELS);

function emptyCvContent(): CvContent {
  return {
    personal: { full_name: "", email: "", phone: "", location: "", summary: "" },
    education: [],
    experience: [],
    skills: [],
    languages: [],
    additional: [],
  };
}

function normalizeCvContent(raw: Document["content"]): CvContent {
  if (!raw || typeof raw !== "object" || Array.isArray(raw) || !("personal" in raw)) {
    return emptyCvContent();
  }
  const personal =
    raw.personal && typeof raw.personal === "object" && !Array.isArray(raw.personal)
      ? raw.personal
      : null;
  return {
    personal: {
      full_name: personal?.full_name ?? "",
      email: personal?.email ?? "",
      phone: personal?.phone ?? "",
      location: personal?.location ?? "",
      summary: personal?.summary ?? "",
    },
    education: Array.isArray(raw.education) ? raw.education.map((e) => ({ ...e })) : [],
    experience: Array.isArray(raw.experience) ? raw.experience.map((e) => ({ ...e })) : [],
    skills: Array.isArray(raw.skills) ? [...raw.skills] : [],
    languages: Array.isArray(raw.languages) ? raw.languages.map((l) => ({ ...l })) : [],
    additional: Array.isArray(raw.additional) ? raw.additional.map((a) => ({ ...a })) : [],
  };
}

function serializeDraft(title: string, packageId: string, cv: CvContent): string {
  return JSON.stringify({ title: title.trim(), packageId, cv });
}

export function CvBuilderView() {
  const searchParams = useSearchParams();
  const requestedId = searchParams.get("id");

  const [savedCvs, setSavedCvs] = useState<Document[]>([]);
  const [packages, setPackages] = useState<ApplicationPackage[]>([]);
  const [activeDocId, setActiveDocId] = useState<string | undefined>(undefined);
  const [title, setTitle] = useState("My CV");
  const [packageId, setPackageId] = useState<string>("");
  const [cv, setCv] = useState<CvContent>(emptyCvContent);
  const [skillInput, setSkillInput] = useState("");

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [savedSnapshot, setSavedSnapshot] = useState<string | null>(null);

  const selectCvDocument = useCallback((doc: Document) => {
    const normalized = normalizeCvContent(doc.content);
    const nextPkg = doc.package_id ?? "";
    setActiveDocId(doc.id);
    setTitle(doc.title);
    setPackageId(nextPkg);
    setCv(normalized);
    setSavedSnapshot(serializeDraft(doc.title, nextPkg, normalized));
    setStatusMessage(null);
    setActionError(null);
  }, []);

  const loadInitial = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [docs, pkgs] = await Promise.all([
        listDocuments({ doc_type: "cv" }),
        listPackages(),
      ]);
      const generatedCvs = docs.filter((d) => d.source === "generated");
      setSavedCvs(generatedCvs);
      setPackages(pkgs);

      const initialDoc =
        (requestedId ? generatedCvs.find((d) => d.id === requestedId) : undefined) ??
        generatedCvs[0];

      if (initialDoc) {
        selectCvDocument(initialDoc);
      } else {
        const blank = emptyCvContent();
        setActiveDocId(undefined);
        setTitle("My CV");
        setPackageId("");
        setCv(blank);
        setSavedSnapshot(serializeDraft("My CV", "", blank));
      }
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to load saved CVs.");
    } finally {
      setLoading(false);
    }
  }, [requestedId, selectCvDocument]);

  useEffect(() => {
    void loadInitial();
  }, [loadInitial]);

  const packageOptions = useMemo(
    () => [
      { value: "", label: "Workspace library (unassigned)" },
      ...packages.map((p) => ({ value: p.id, label: p.name })),
    ],
    [packages],
  );

  const isDirty = useMemo(
    () => savedSnapshot !== null && serializeDraft(title, packageId, cv) !== savedSnapshot,
    [savedSnapshot, title, packageId, cv],
  );

  const handleNewCv = () => {
    const nextTitle = `CV ${savedCvs.length + 1}`;
    const blank = emptyCvContent();
    setActiveDocId(undefined);
    setTitle(nextTitle);
    setPackageId("");
    setCv(blank);
    setSavedSnapshot(serializeDraft(nextTitle, "", blank));
    setStatusMessage(null);
    setActionError(null);
  };

  const handleImportProfile = async () => {
    setImporting(true);
    setActionError(null);
    setStatusMessage(null);
    try {
      const profile = await getProfile();
      if (!profile) {
        setActionError("No profile data found yet. Complete your profile first.");
        return;
      }

      setCv((prev) => {
        const importedEducation = [...prev.education];
        if (importedEducation.length === 0 && (profile.current_level || profile.intended_field)) {
          const degreeParts = [
            profile.current_level ? EDUCATION_LEVEL_LABELS[profile.current_level] : "",
            profile.intended_field ? FIELD_LABELS[profile.intended_field] : "",
          ].filter(Boolean);
          const gradeInfo =
            profile.grade_avg !== null && profile.grade_scale !== null
              ? `GPA: ${profile.grade_avg} / ${profile.grade_scale}`
              : "";
          importedEducation.push({
            institution: "",
            degree: degreeParts.join(" — "),
            start_date: "",
            end_date: "",
            details: gradeInfo,
          });
        }

        return {
          ...prev,
          personal: {
            ...prev.personal,
            full_name: profile.full_name ?? prev.personal.full_name,
            email: profile.email ?? prev.personal.email,
            summary: profile.career_objective ?? prev.personal.summary,
          },
          education: importedEducation,
          experience:
            Array.isArray(profile.experiences) && profile.experiences.length > 0
              ? profile.experiences.map((e) => ({
                  title: e.title,
                  organization: e.organization,
                  start_date: e.start_date ?? "",
                  end_date: e.end_date ?? "",
                  description: e.description ?? "",
                }))
              : prev.experience,
          skills: Array.isArray(profile.skills) && profile.skills.length > 0 ? [...profile.skills] : prev.skills,
          languages:
            Array.isArray(profile.languages) && profile.languages.length > 0
              ? profile.languages.map((l) => ({ language: l.language, cefr: l.cefr }))
              : prev.languages,
        };
      });

      setStatusMessage("Imported details from your profile. Review and save when ready.");
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Could not import profile.");
    } finally {
      setImporting(false);
    }
  };

  const handleSave = async () => {
    setActionError(null);
    setStatusMessage(null);
    if (!title.trim()) {
      setActionError("Please give this CV a title before saving.");
      return;
    }

    setSaving(true);
    try {
      const saved = await saveGenerated({
        id: activeDocId,
        doc_type: "cv",
        title: title.trim(),
        content: cv,
        package_id: packageId || null,
      });

      setActiveDocId(saved.id);
      setSavedCvs((prev) => {
        const exists = prev.some((d) => d.id === saved.id);
        return exists ? prev.map((d) => (d.id === saved.id ? saved : d)) : [saved, ...prev];
      });
      setSavedSnapshot(serializeDraft(saved.title, saved.package_id ?? "", cv));
      setStatusMessage(`Saved "${saved.title}".`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Could not save CV.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteActive = async () => {
    if (!activeDocId) return;
    setDeleting(true);
    setActionError(null);
    setStatusMessage(null);
    try {
      await deleteDocument(activeDocId);
      const remaining = savedCvs.filter((d) => d.id !== activeDocId);
      setSavedCvs(remaining);
      if (remaining[0]) {
        selectCvDocument(remaining[0]);
      } else {
        handleNewCv();
      }
      setStatusMessage("Deleted CV.");
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Could not delete CV.");
    } finally {
      setDeleting(false);
    }
  };

  const handleAddSkill = () => {
    const cleaned = skillInput.trim();
    if (!cleaned) return;
    if (!cv.skills.some((s) => s.toLowerCase() === cleaned.toLowerCase())) {
      setCv((prev) => ({ ...prev, skills: [...prev.skills, cleaned] }));
    }
    setSkillInput("");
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
          <h1 className="font-semibold">Unable to load CV Builder</h1>
        </div>
        <p className="text-sm text-red-700">{loadError}</p>
        <Button type="button" variant="secondary" onClick={loadInitial}>
          Retry
        </Button>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header & Top Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">CV Builder</h1>
          <p className="mt-1 text-sm text-slate-600">
            Build structured text-only CVs, import from your profile, preview live, save to a package, and export to PDF.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="secondary" disabled={saving || deleting} onClick={handleNewCv}>
            <FilePlus2 size={15} /> New CV
          </Button>
          <Button
            type="button"
            variant="secondary"
            disabled={importing || saving || deleting}
            onClick={handleImportProfile}
          >
            <UserCheck size={15} /> {importing ? "Importing..." : "Import from profile"}
          </Button>
          <Button
            type="button"
            variant="secondary"
            disabled={deleting}
            onClick={() => exportCvToPdf(cv, title)}
          >
            <Download size={15} /> Export PDF
          </Button>
          <Button type="button" disabled={saving || deleting} onClick={handleSave}>
            {saving ? (
              <Spinner className="h-4 w-4 border-white/40 border-t-white" />
            ) : (
              <Save size={15} />
            )}
            {saving ? "Saving..." : "Save CV"}
          </Button>
        </div>
      </div>

      {/* Saved CVs Bar */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Saved CVs ({savedCvs.length}):
            </span>
            {savedCvs.length === 0 ? (
              <span className="text-xs text-slate-500">No saved CVs yet — create your first one below.</span>
            ) : (
              savedCvs.map((doc) => {
                const active = doc.id === activeDocId;
                return (
                  <button
                    key={doc.id}
                    type="button"
                    disabled={saving || deleting}
                    onClick={() => selectCvDocument(doc)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition disabled:opacity-50 ${
                      active
                        ? "border-indigo-600 bg-indigo-600 text-white"
                        : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {doc.title}
                  </button>
                );
              })
            )}
          </div>

          <div className="flex items-center gap-2">
            {isDirty ? (
              <Badge tone="amber">Unsaved changes</Badge>
            ) : activeDocId ? (
              <Badge tone="green">Saved</Badge>
            ) : (
              <Badge tone="neutral">Not saved yet</Badge>
            )}
            {activeDocId && (
              <Button
                type="button"
                variant="ghost"
                className="px-2.5 py-1.5 text-xs text-red-600 hover:bg-red-50 hover:text-red-700"
                disabled={deleting}
                onClick={handleDeleteActive}
              >
                <Trash2 size={14} /> {deleting ? "Deleting..." : "Delete saved CV"}
              </Button>
            )}
          </div>
        </div>

        <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
          <Input
            label="CV title"
            placeholder="e.g. Academic CV — Machine Learning"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <Select
            label="Save to package"
            options={packageOptions}
            value={packageId}
            onChange={(e) => setPackageId(e.target.value)}
          />
        </div>

        {actionError && (
          <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            <AlertCircle size={16} />
            <span>{actionError}</span>
          </div>
        )}
        {statusMessage && (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
            <CheckCircle2 size={16} />
            <span>{statusMessage}</span>
          </div>
        )}
      </Card>

      {/* Split Editor + Live Preview */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Editor Column */}
        <div className="space-y-5">
          {/* Personal */}
          <Card className="space-y-4">
            <h2 className="text-base font-semibold text-slate-900">Personal Details</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="Full name"
                value={cv.personal.full_name}
                onChange={(e) =>
                  setCv((prev) => ({
                    ...prev,
                    personal: { ...prev.personal, full_name: e.target.value },
                  }))
                }
              />
              <Input
                label="Email"
                type="email"
                value={cv.personal.email}
                onChange={(e) =>
                  setCv((prev) => ({
                    ...prev,
                    personal: { ...prev.personal, email: e.target.value },
                  }))
                }
              />
              <Input
                label="Phone"
                value={cv.personal.phone ?? ""}
                onChange={(e) =>
                  setCv((prev) => ({
                    ...prev,
                    personal: { ...prev.personal, phone: e.target.value },
                  }))
                }
              />
              <Input
                label="Location"
                placeholder="City, Country"
                value={cv.personal.location ?? ""}
                onChange={(e) =>
                  setCv((prev) => ({
                    ...prev,
                    personal: { ...prev.personal, location: e.target.value },
                  }))
                }
              />
            </div>
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-slate-700">Summary</span>
              <textarea
                rows={3}
                value={cv.personal.summary ?? ""}
                onChange={(e) =>
                  setCv((prev) => ({
                    ...prev,
                    personal: { ...prev.personal, summary: e.target.value },
                  }))
                }
                placeholder="Concise academic or career summary..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
              />
            </label>
          </Card>

          {/* Education */}
          <Card className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">Education</h2>
              <Button
                type="button"
                variant="secondary"
                className="px-3 py-1.5 text-xs"
                onClick={() =>
                  setCv((prev) => ({
                    ...prev,
                    education: [
                      ...prev.education,
                      { institution: "", degree: "", start_date: "", end_date: "", details: "" },
                    ],
                  }))
                }
              >
                <Plus size={14} /> Add education
              </Button>
            </div>

            {cv.education.length === 0 ? (
              <EmptyState
                title="No education entries"
                description="Empty sections are automatically omitted from your CV preview and PDF."
              />
            ) : (
              <div className="space-y-4">
                {cv.education.map((edu, idx) => (
                  <div key={idx} className="space-y-3 rounded-lg border border-slate-200 p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-500">
                        Education #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setCv((prev) => ({
                            ...prev,
                            education: prev.education.filter((_, i) => i !== idx),
                          }))
                        }
                        className="text-xs text-red-600 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Input
                        label="Institution"
                        value={edu.institution}
                        onChange={(e) =>
                          setCv((prev) => ({
                            ...prev,
                            education: prev.education.map((item, i) =>
                              i === idx ? { ...item, institution: e.target.value } : item,
                            ),
                          }))
                        }
                      />
                      <Input
                        label="Degree / Program"
                        value={edu.degree}
                        onChange={(e) =>
                          setCv((prev) => ({
                            ...prev,
                            education: prev.education.map((item, i) =>
                              i === idx ? { ...item, degree: e.target.value } : item,
                            ),
                          }))
                        }
                      />
                      <Input
                        label="Start date"
                        placeholder="e.g. 2022-09"
                        value={edu.start_date ?? ""}
                        onChange={(e) =>
                          setCv((prev) => ({
                            ...prev,
                            education: prev.education.map((item, i) =>
                              i === idx ? { ...item, start_date: e.target.value } : item,
                            ),
                          }))
                        }
                      />
                      <Input
                        label="End date"
                        placeholder="e.g. 2026-06 or Present"
                        value={edu.end_date ?? ""}
                        onChange={(e) =>
                          setCv((prev) => ({
                            ...prev,
                            education: prev.education.map((item, i) =>
                              i === idx ? { ...item, end_date: e.target.value } : item,
                            ),
                          }))
                        }
                      />
                    </div>
                    <Input
                      label="Details (GPA, coursework, thesis)"
                      value={edu.details ?? ""}
                      onChange={(e) =>
                        setCv((prev) => ({
                          ...prev,
                          education: prev.education.map((item, i) =>
                            i === idx ? { ...item, details: e.target.value } : item,
                          ),
                        }))
                      }
                    />
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Experience */}
          <Card className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">Experience</h2>
              <Button
                type="button"
                variant="secondary"
                className="px-3 py-1.5 text-xs"
                onClick={() =>
                  setCv((prev) => ({
                    ...prev,
                    experience: [
                      ...prev.experience,
                      { title: "", organization: "", start_date: "", end_date: "", description: "" },
                    ],
                  }))
                }
              >
                <Plus size={14} /> Add experience
              </Button>
            </div>

            {cv.experience.length === 0 ? (
              <EmptyState
                title="No experience entries"
                description="Add internships, research, employment, or volunteering experiences."
              />
            ) : (
              <div className="space-y-4">
                {cv.experience.map((exp, idx) => (
                  <div key={idx} className="space-y-3 rounded-lg border border-slate-200 p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-500">
                        Experience #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setCv((prev) => ({
                            ...prev,
                            experience: prev.experience.filter((_, i) => i !== idx),
                          }))
                        }
                        className="text-xs text-red-600 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Input
                        label="Role / Title"
                        value={exp.title}
                        onChange={(e) =>
                          setCv((prev) => ({
                            ...prev,
                            experience: prev.experience.map((item, i) =>
                              i === idx ? { ...item, title: e.target.value } : item,
                            ),
                          }))
                        }
                      />
                      <Input
                        label="Organization"
                        value={exp.organization}
                        onChange={(e) =>
                          setCv((prev) => ({
                            ...prev,
                            experience: prev.experience.map((item, i) =>
                              i === idx ? { ...item, organization: e.target.value } : item,
                            ),
                          }))
                        }
                      />
                      <Input
                        label="Start date"
                        placeholder="e.g. 2025-06"
                        value={exp.start_date ?? ""}
                        onChange={(e) =>
                          setCv((prev) => ({
                            ...prev,
                            experience: prev.experience.map((item, i) =>
                              i === idx ? { ...item, start_date: e.target.value } : item,
                            ),
                          }))
                        }
                      />
                      <Input
                        label="End date"
                        placeholder="e.g. 2025-08 or empty if ongoing"
                        value={exp.end_date ?? ""}
                        onChange={(e) =>
                          setCv((prev) => ({
                            ...prev,
                            experience: prev.experience.map((item, i) =>
                              i === idx ? { ...item, end_date: e.target.value } : item,
                            ),
                          }))
                        }
                      />
                    </div>
                    <label className="block text-sm">
                      <span className="mb-1 block font-medium text-slate-700">Description</span>
                      <textarea
                        rows={2}
                        value={exp.description ?? ""}
                        onChange={(e) =>
                          setCv((prev) => ({
                            ...prev,
                            experience: prev.experience.map((item, i) =>
                              i === idx ? { ...item, description: e.target.value } : item,
                            ),
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                      />
                    </label>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Skills & Languages */}
          <Card className="space-y-5">
            <div className="space-y-3">
              <h2 className="text-base font-semibold text-slate-900">Skills</h2>
              <div className="flex gap-2">
                <div className="flex-1">
                  <Input
                    placeholder="Add a skill (e.g. Python)"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddSkill();
                      }
                    }}
                  />
                </div>
                <Button type="button" variant="secondary" onClick={handleAddSkill}>
                  Add
                </Button>
              </div>
              {cv.skills.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No skills added yet. Empty sections are omitted from your CV preview and PDF.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {cv.skills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-800"
                    >
                      {skill}
                      <button
                        type="button"
                        aria-label={`Remove ${skill}`}
                        onClick={() =>
                          setCv((prev) => ({
                            ...prev,
                            skills: prev.skills.filter((s) => s !== skill),
                          }))
                        }
                        className="text-indigo-500 hover:text-indigo-800"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-3 border-t border-slate-100 pt-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">Languages</h2>
                <Button
                  type="button"
                  variant="secondary"
                  className="px-3 py-1.5 text-xs"
                  onClick={() =>
                    setCv((prev) => ({
                      ...prev,
                      languages: [...prev.languages, { language: "", cefr: "B2" }],
                    }))
                  }
                >
                  <Plus size={14} /> Add language
                </Button>
              </div>

              {cv.languages.length === 0 && (
                <p className="text-xs text-slate-500">
                  No languages added yet. Empty sections are omitted from your CV preview and PDF.
                </p>
              )}

              {cv.languages.map((lang, idx) => (
                <div key={idx} className="flex flex-wrap items-end gap-2">
                  <div className="min-w-[160px] flex-1">
                    <Input
                      label={idx === 0 ? "Language" : undefined}
                      placeholder="e.g. English"
                      value={lang.language}
                      onChange={(e) =>
                        setCv((prev) => ({
                          ...prev,
                          languages: prev.languages.map((item, i) =>
                            i === idx ? { ...item, language: e.target.value } : item,
                          ),
                        }))
                      }
                    />
                  </div>
                  <div className="w-28">
                    <Select
                      label={idx === 0 ? "CEFR" : undefined}
                      options={CEFR_OPTIONS}
                      value={lang.cefr}
                      onChange={(e) =>
                        setCv((prev) => ({
                          ...prev,
                          languages: prev.languages.map((item, i) =>
                            i === idx ? { ...item, cefr: e.target.value as CefrLevel } : item,
                          ),
                        }))
                      }
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    aria-label={`Remove ${lang.language.trim() || `language #${idx + 1}`}`}
                    className="px-2.5 py-2 text-xs text-red-600"
                    onClick={() =>
                      setCv((prev) => ({
                        ...prev,
                        languages: prev.languages.filter((_, i) => i !== idx),
                      }))
                    }
                  >
                    <Trash2 size={14} aria-hidden />
                  </Button>
                </div>
              ))}
            </div>
          </Card>

          {/* ONE Additional Section with typed entries */}
          <Card className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Additional</h2>
                <p className="text-xs text-slate-500">
                  Certificates, achievements, references, or other items in one section.
                </p>
              </div>
              <Button
                type="button"
                variant="secondary"
                className="px-3 py-1.5 text-xs"
                onClick={() =>
                  setCv((prev) => ({
                    ...prev,
                    additional: [
                      ...prev.additional,
                      { type: "certificate", title: "", date: "", description: "" },
                    ],
                  }))
                }
              >
                <Plus size={14} /> Add item
              </Button>
            </div>

            {cv.additional.length === 0 ? (
              <EmptyState
                title="No additional items"
                description="Optionally add certificates, achievements, references, or other notes."
              />
            ) : (
              <div className="space-y-4">
                {cv.additional.map((entry, idx) => (
                  <div key={idx} className="space-y-3 rounded-lg border border-slate-200 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone="blue">{CV_ADDITIONAL_TYPE_LABELS[entry.type]}</Badge>
                      <button
                        type="button"
                        onClick={() =>
                          setCv((prev) => ({
                            ...prev,
                            additional: prev.additional.filter((_, i) => i !== idx),
                          }))
                        }
                        className="text-xs text-red-600 hover:underline"
                      >
                        Remove
                      </button>
                    </div>

                    <Select
                      label="Entry type"
                      options={ADDITIONAL_TYPE_OPTIONS}
                      value={entry.type}
                      onChange={(e) => {
                        const nextType = e.target.value as CvAdditionalType;
                        setCv((prev) => ({
                          ...prev,
                          additional: prev.additional.map((item, i) => {
                            if (i !== idx) return item;
                            if (nextType === "reference") {
                              return {
                                type: "reference",
                                name: item.name ?? "",
                                role: item.role ?? "",
                                organization: item.organization ?? "",
                              } satisfies CvAdditionalEntry;
                            }
                            return {
                              type: nextType,
                              title: item.title ?? "",
                              date: item.date ?? "",
                              description: item.description ?? "",
                            } satisfies CvAdditionalEntry;
                          }),
                        }));
                      }}
                    />

                    {entry.type === "reference" ? (
                      <div className="grid gap-3 sm:grid-cols-3">
                        <Input
                          label="Name"
                          value={entry.name ?? ""}
                          onChange={(e) =>
                            setCv((prev) => ({
                              ...prev,
                              additional: prev.additional.map((item, i) =>
                                i === idx ? { ...item, name: e.target.value } : item,
                              ),
                            }))
                          }
                        />
                        <Input
                          label="Role"
                          value={entry.role ?? ""}
                          onChange={(e) =>
                            setCv((prev) => ({
                              ...prev,
                              additional: prev.additional.map((item, i) =>
                                i === idx ? { ...item, role: e.target.value } : item,
                              ),
                            }))
                          }
                        />
                        <Input
                          label="Organization"
                          value={entry.organization ?? ""}
                          onChange={(e) =>
                            setCv((prev) => ({
                              ...prev,
                              additional: prev.additional.map((item, i) =>
                                i === idx ? { ...item, organization: e.target.value } : item,
                              ),
                            }))
                          }
                        />
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="grid gap-3 sm:grid-cols-2">
                          <Input
                            label="Title"
                            value={entry.title ?? ""}
                            onChange={(e) =>
                              setCv((prev) => ({
                                ...prev,
                                additional: prev.additional.map((item, i) =>
                                  i === idx ? { ...item, title: e.target.value } : item,
                                ),
                              }))
                            }
                          />
                          <Input
                            label="Date (optional)"
                            placeholder="e.g. 2025-11"
                            value={entry.date ?? ""}
                            onChange={(e) =>
                              setCv((prev) => ({
                                ...prev,
                                additional: prev.additional.map((item, i) =>
                                  i === idx ? { ...item, date: e.target.value } : item,
                                ),
                              }))
                            }
                          />
                        </div>
                        <Input
                          label="Description"
                          value={entry.description ?? ""}
                          onChange={(e) =>
                            setCv((prev) => ({
                              ...prev,
                              additional: prev.additional.map((item, i) =>
                                i === idx ? { ...item, description: e.target.value } : item,
                              ),
                            }))
                          }
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Live Preview Column */}
        <div className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              Live Preview (Single Text-Only Template)
            </h2>
            <span className="text-xs text-slate-400">Empty sections omitted</span>
          </div>
          <CvPreview cv={cv} />
        </div>
      </div>
    </div>
  );
}
