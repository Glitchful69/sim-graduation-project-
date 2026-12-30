"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Plus, Trash2 } from "lucide-react";
import { Badge, Button, Card, Input, Select, Spinner } from "@/components/ui";
import {
  CEFR_LEVELS,
  EDUCATION_LEVEL_LABELS,
  EXPERIENCE_TYPE_LABELS,
  FIELD_LABELS,
  TARGET_LEVEL_LABELS,
  toOptions,
  type CefrLevel,
  type EducationLevel,
  type ExperienceType,
  type Field,
  type TargetLevel,
} from "@/lib/enums";
import { getProfile, upsertProfile } from "@/repos/profile";
import type { Experience, LanguageEntry, Profile, ProfileInput } from "@/types";
import { computeProfileCompleteness } from "./completeness";
import { TagInput } from "./TagInput";
import { profileFormSchema } from "./validation";

const GRADE_SCALE_PRESETS = [4.0, 5.0, 10, 20, 100];

const CURRENT_LEVEL_OPTIONS = toOptions(EDUCATION_LEVEL_LABELS);
const TARGET_LEVEL_OPTIONS = toOptions(TARGET_LEVEL_LABELS);
const FIELD_OPTIONS = toOptions(FIELD_LABELS);
const EXPERIENCE_TYPE_OPTIONS = toOptions(EXPERIENCE_TYPE_LABELS);
const CEFR_OPTIONS = CEFR_LEVELS.map((level) => ({ value: level, label: level }));

interface FormDraft {
  full_name: string;
  email: string;
  nationality: string;
  current_level: EducationLevel | "";
  target_level: TargetLevel | "";
  intended_field: Field | "";
  grade_avg: string;
  grade_scale: string;
  languages: LanguageEntry[];
  skills: string[];
  experiences: Experience[];
  career_objective: string;
  preferred_countries: string[];
}

function profileToDraft(profile: Profile | null): FormDraft {
  return {
    full_name: profile?.full_name ?? "",
    email: profile?.email ?? "",
    nationality: profile?.nationality ?? "",
    current_level: profile?.current_level ?? "",
    target_level: profile?.target_level ?? "",
    intended_field: profile?.intended_field ?? "",
    grade_avg: profile?.grade_avg !== null && profile?.grade_avg !== undefined ? String(profile.grade_avg) : "",
    grade_scale:
      profile?.grade_scale !== null && profile?.grade_scale !== undefined ? String(profile.grade_scale) : "",
    languages: Array.isArray(profile?.languages) ? profile.languages.map((l) => ({ ...l })) : [],
    skills: Array.isArray(profile?.skills) ? [...profile.skills] : [],
    experiences: Array.isArray(profile?.experiences) ? profile.experiences.map((e) => ({ ...e })) : [],
    career_objective: profile?.career_objective ?? "",
    preferred_countries: Array.isArray(profile?.preferred_countries) ? [...profile.preferred_countries] : [],
  };
}

function draftToProfileSnapshot(draft: FormDraft, base: Profile | null): Profile {
  const avgNum = draft.grade_avg.trim() === "" ? null : Number(draft.grade_avg);
  const scaleNum = draft.grade_scale.trim() === "" ? null : Number(draft.grade_scale);
  return {
    id: base?.id ?? "preview",
    full_name: draft.full_name.trim() || null,
    email: draft.email || null,
    nationality: draft.nationality.trim() || null,
    current_level: draft.current_level || null,
    target_level: draft.target_level || null,
    intended_field: draft.intended_field || null,
    grade_avg: avgNum !== null && Number.isFinite(avgNum) ? avgNum : null,
    grade_scale: scaleNum !== null && Number.isFinite(scaleNum) ? scaleNum : null,
    languages: draft.languages,
    skills: draft.skills,
    experiences: draft.experiences,
    career_objective: draft.career_objective.trim() || null,
    preferred_countries: draft.preferred_countries,
    created_at: base?.created_at ?? "",
    updated_at: base?.updated_at ?? "",
  };
}

export function ProfileView() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [draft, setDraft] = useState<FormDraft>(() => profileToDraft(null));
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await getProfile();
      setProfile(data);
      setDraft(profileToDraft(data));
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to load profile.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const liveSnapshot = useMemo(() => draftToProfileSnapshot(draft, profile), [draft, profile]);
  const completeness = useMemo(() => computeProfileCompleteness(liveSnapshot), [liveSnapshot]);

  const updateDraft = useCallback((updater: (prev: FormDraft) => FormDraft, clearErrorKeys?: string[]) => {
    setDraft(updater);
    setSavedNotice(false);
    if (clearErrorKeys?.length) {
      setFieldErrors((prev) => {
        let changed = false;
        const next = { ...prev };
        for (const key of clearErrorKeys) {
          if (key in next) {
            delete next[key];
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    }
  }, []);

  function addLanguage() {
    updateDraft((d) => ({
      ...d,
      languages: [...d.languages, { language: "", cefr: "B2", test: "", score: "" }],
    }));
  }

  function updateLanguage(index: number, patch: Partial<LanguageEntry>) {
    updateDraft(
      (d) => ({
        ...d,
        languages: d.languages.map((item, i) => (i === index ? { ...item, ...patch } : item)),
      }),
      [`languages.${index}.language`],
    );
  }

  function removeLanguage(index: number) {
    updateDraft((d) => ({
      ...d,
      languages: d.languages.filter((_, i) => i !== index),
    }));
  }

  function addExperience() {
    updateDraft((d) => ({
      ...d,
      experiences: [
        ...d.experiences,
        { type: "internship", title: "", organization: "", start_date: "", end_date: "", description: "" },
      ],
    }));
  }

  function updateExperience(index: number, patch: Partial<Experience>) {
    updateDraft(
      (d) => ({
        ...d,
        experiences: d.experiences.map((item, i) => (i === index ? { ...item, ...patch } : item)),
      }),
      [`experiences.${index}.title`, `experiences.${index}.organization`, `experiences.${index}.end_date`],
    );
  }

  function removeExperience(index: number) {
    updateDraft((d) => ({
      ...d,
      experiences: d.experiences.filter((_, i) => i !== index),
    }));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (saving) return;
    setSavedNotice(false);
    setSaveError(null);
    setFieldErrors({});

    const parsed = profileFormSchema.safeParse({
      full_name: draft.full_name,
      nationality: draft.nationality,
      current_level: draft.current_level || undefined,
      target_level: draft.target_level || undefined,
      intended_field: draft.intended_field || undefined,
      grade_avg: draft.grade_avg.trim() === "" ? undefined : Number(draft.grade_avg),
      grade_scale: draft.grade_scale.trim() === "" ? undefined : Number(draft.grade_scale),
      languages: draft.languages.map((l) => ({
        language: l.language,
        cefr: l.cefr,
        test: l.test?.trim() || undefined,
        score: l.score?.trim() || undefined,
      })),
      skills: draft.skills,
      experiences: draft.experiences.map((exp) => ({
        type: exp.type,
        title: exp.title,
        organization: exp.organization,
        start_date: exp.start_date?.trim() || undefined,
        end_date: exp.end_date?.trim() || undefined,
        description: exp.description?.trim() || undefined,
      })),
      career_objective: draft.career_objective,
      preferred_countries: draft.preferred_countries,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".");
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      setSaveError("Please review the highlighted fields before saving.");
      return;
    }

    const v = parsed.data;
    const patch: ProfileInput = {
      full_name: v.full_name || null,
      nationality: v.nationality,
      current_level: v.current_level,
      target_level: v.target_level,
      intended_field: v.intended_field,
      grade_avg: v.grade_avg,
      grade_scale: v.grade_scale,
      languages: v.languages.map((l) => ({
        language: l.language,
        cefr: l.cefr,
        ...(l.test ? { test: l.test } : {}),
        ...(l.score ? { score: l.score } : {}),
      })),
      skills: v.skills,
      experiences: v.experiences.map((exp) => ({
        type: exp.type,
        title: exp.title,
        organization: exp.organization,
        ...(exp.start_date ? { start_date: exp.start_date } : {}),
        ...(exp.end_date ? { end_date: exp.end_date } : {}),
        ...(exp.description ? { description: exp.description } : {}),
      })),
      career_objective: v.career_objective || null,
      preferred_countries: v.preferred_countries,
    };

    setSaving(true);
    try {
      const saved = await upsertProfile(patch);
      setProfile(saved);
      setDraft(profileToDraft(saved));
      setSavedNotice(true);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Could not save profile.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (loadError) {
    return (
      <Card className="mx-auto max-w-3xl space-y-3 border-red-200 bg-red-50">
        <div className="flex items-center gap-2 text-red-800">
          <AlertCircle size={18} />
          <h1 className="font-semibold">Unable to load profile</h1>
        </div>
        <p className="text-sm text-red-700">{loadError}</p>
        <Button type="button" variant="secondary" onClick={load}>
          Try again
        </Button>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Student Profile</h1>
          <p className="text-sm text-slate-600">
            Your academic profile powers compatibility checks and helps prefill your CV.
          </p>
        </div>
        <Badge tone={completeness.isRequiredComplete ? "green" : "amber"}>
          {completeness.isRequiredComplete ? "Eligibility Ready" : "Required Fields Incomplete"}
        </Badge>
      </div>

      {/* Completeness Indicator */}
      <Card className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-sm font-semibold text-slate-900">Profile Completeness</p>
            <p className="text-xs text-slate-500">
              {completeness.completedCount} of {completeness.totalCount} sections completed
            </p>
          </div>
          <span className="text-lg font-bold text-indigo-700">{completeness.percentage}%</span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-indigo-600 transition-all duration-300"
            style={{ width: `${completeness.percentage}%` }}
          />
        </div>
        {completeness.missingRequired.length > 0 && (
          <p className="text-xs text-amber-700">
            Required for eligibility checks: {completeness.missingRequired.join(", ")}.
          </p>
        )}
        {completeness.missingRequired.length === 0 && completeness.missingOptional.length > 0 && (
          <p className="text-xs text-slate-500">
            Optional sections to strengthen your profile: {completeness.missingOptional.join(", ")}.
          </p>
        )}
      </Card>

      <form onSubmit={onSubmit} className="space-y-6" noValidate>
        {/* Required Academic Info */}
        <Card className="space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-base font-semibold text-slate-900">Academic &amp; Personal Details</h2>
            <p className="text-xs text-slate-500">Fields marked with * are required for eligibility matching.</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Full name"
              name="full_name"
              value={draft.full_name}
              onChange={(e) => updateDraft((d) => ({ ...d, full_name: e.target.value }))}
              placeholder="e.g. Nour Hassan"
            />
            <Input
              label="Account email"
              name="email"
              value={draft.email}
              readOnly
              disabled
              className="bg-slate-50 text-slate-500"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Nationality *"
              name="nationality"
              value={draft.nationality}
              onChange={(e) => updateDraft((d) => ({ ...d, nationality: e.target.value }), ["nationality"])}
              placeholder="e.g. Egypt"
              error={fieldErrors.nationality}
              required
            />
            <Select
              label="Intended field of study *"
              name="intended_field"
              value={draft.intended_field}
              onChange={(e) =>
                updateDraft((d) => ({ ...d, intended_field: e.target.value as Field | "" }), ["intended_field"])
              }
              options={FIELD_OPTIONS}
              placeholder="Select field of study"
              error={fieldErrors.intended_field}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Current education level *"
              name="current_level"
              value={draft.current_level}
              onChange={(e) =>
                updateDraft((d) => ({ ...d, current_level: e.target.value as EducationLevel | "" }), ["current_level"])
              }
              options={CURRENT_LEVEL_OPTIONS}
              placeholder="Select current level"
              error={fieldErrors.current_level}
            />
            <Select
              label="Target degree level *"
              name="target_level"
              value={draft.target_level}
              onChange={(e) =>
                updateDraft((d) => ({ ...d, target_level: e.target.value as TargetLevel | "" }), ["target_level"])
              }
              options={TARGET_LEVEL_OPTIONS}
              placeholder="Select target level"
              error={fieldErrors.target_level}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Grade average *"
              name="grade_avg"
              type="number"
              step="0.01"
              min="0"
              value={draft.grade_avg}
              onChange={(e) => updateDraft((d) => ({ ...d, grade_avg: e.target.value }), ["grade_avg"])}
              placeholder="e.g. 3.4"
              error={fieldErrors.grade_avg}
            />
            <div className="space-y-1.5">
              <Input
                label="Grade scale *"
                name="grade_scale"
                type="number"
                step="0.1"
                min="0.1"
                value={draft.grade_scale}
                onChange={(e) => updateDraft((d) => ({ ...d, grade_scale: e.target.value }), ["grade_scale", "grade_avg"])}
                placeholder="e.g. 4.0 or 100"
                error={fieldErrors.grade_scale}
              />
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-slate-500">Quick scale:</span>
                {GRADE_SCALE_PRESETS.map((scale) => {
                  const active = draft.grade_scale === String(scale);
                  return (
                    <button
                      key={scale}
                      type="button"
                      aria-pressed={active}
                      onClick={() => updateDraft((d) => ({ ...d, grade_scale: String(scale) }), ["grade_scale", "grade_avg"])}
                      className={`rounded border px-2 py-0.5 text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                        active
                          ? "border-indigo-600 bg-indigo-50 font-medium text-indigo-700"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {scale}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </Card>

        {/* Languages (Optional) */}
        <Card className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Languages (Optional)</h2>
              <p className="text-xs text-slate-500">Add spoken or tested languages with CEFR proficiency.</p>
            </div>
            <Button type="button" variant="secondary" onClick={addLanguage}>
              <Plus size={16} /> Add language
            </Button>
          </div>

          {draft.languages.length === 0 ? (
            <p className="text-sm text-slate-500">No languages added yet.</p>
          ) : (
            <div className="space-y-3">
              {draft.languages.map((lang, idx) => (
                <div
                  key={idx}
                  className="grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:grid-cols-12 sm:items-end"
                >
                  <div className="sm:col-span-4">
                    <Input
                      label="Language"
                      value={lang.language}
                      onChange={(e) => updateLanguage(idx, { language: e.target.value })}
                      placeholder="e.g. English"
                      error={fieldErrors[`languages.${idx}.language`]}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Select
                      label="CEFR"
                      value={lang.cefr}
                      onChange={(e) => updateLanguage(idx, { cefr: e.target.value as CefrLevel })}
                      options={CEFR_OPTIONS}
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <Input
                      label="Test (optional)"
                      value={lang.test ?? ""}
                      onChange={(e) => updateLanguage(idx, { test: e.target.value })}
                      placeholder="e.g. IELTS"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Input
                      label="Score (optional)"
                      value={lang.score ?? ""}
                      onChange={(e) => updateLanguage(idx, { score: e.target.value })}
                      placeholder="e.g. 7.0"
                    />
                  </div>
                  <div className="flex justify-end sm:col-span-1">
                    <Button
                      type="button"
                      variant="ghost"
                      aria-label={`Remove ${lang.language.trim() || `language #${idx + 1}`}`}
                      onClick={() => removeLanguage(idx)}
                      className="text-red-600 hover:bg-red-50"
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Skills & Preferred Countries (Optional) */}
        <Card className="space-y-5">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-base font-semibold text-slate-900">Skills &amp; Preferences (Optional)</h2>
            <p className="text-xs text-slate-500">Add skills for CV generation and countries you aim to study or intern in.</p>
          </div>

          <TagInput
            label="Skills"
            placeholder="Type a skill and press Enter (e.g. Python, Data Analysis)"
            values={draft.skills}
            onChange={(skills) => updateDraft((d) => ({ ...d, skills }))}
          />

          <TagInput
            label="Preferred countries"
            placeholder="Type a country and press Enter (e.g. Germany, Canada)"
            values={draft.preferred_countries}
            onChange={(preferred_countries) => updateDraft((d) => ({ ...d, preferred_countries }))}
          />
        </Card>

        {/* Experiences (Optional) */}
        <Card className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Experiences (Optional)</h2>
              <p className="text-xs text-slate-500">Employment, internships, research, or volunteering.</p>
            </div>
            <Button type="button" variant="secondary" onClick={addExperience}>
              <Plus size={16} /> Add experience
            </Button>
          </div>

          {draft.experiences.length === 0 ? (
            <p className="text-sm text-slate-500">No experiences added yet.</p>
          ) : (
            <div className="space-y-4">
              {draft.experiences.map((exp, idx) => (
                <div key={idx} className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Experience #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeExperience(idx)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-800"
                    >
                      <Trash2 size={14} /> Remove
                    </button>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <Select
                      label="Type"
                      value={exp.type}
                      onChange={(e) => updateExperience(idx, { type: e.target.value as ExperienceType })}
                      options={EXPERIENCE_TYPE_OPTIONS}
                    />
                    <Input
                      label="Role / Title"
                      value={exp.title}
                      onChange={(e) => updateExperience(idx, { title: e.target.value })}
                      placeholder="e.g. Research Assistant"
                      error={fieldErrors[`experiences.${idx}.title`]}
                    />
                    <Input
                      label="Organization"
                      value={exp.organization}
                      onChange={(e) => updateExperience(idx, { organization: e.target.value })}
                      placeholder="e.g. Cairo University"
                      error={fieldErrors[`experiences.${idx}.organization`]}
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Input
                      label="Start date"
                      type="date"
                      value={exp.start_date ?? ""}
                      onChange={(e) => updateExperience(idx, { start_date: e.target.value })}
                    />
                    <Input
                      label="End date (leave blank if ongoing)"
                      type="date"
                      value={exp.end_date ?? ""}
                      onChange={(e) => updateExperience(idx, { end_date: e.target.value })}
                      error={fieldErrors[`experiences.${idx}.end_date`]}
                    />
                  </div>
                  <label className="block text-sm">
                    <span className="mb-1 block font-medium text-slate-700">Description</span>
                    <textarea
                      rows={2}
                      value={exp.description ?? ""}
                      onChange={(e) => updateExperience(idx, { description: e.target.value })}
                      placeholder="Summarize your responsibilities and measurable results..."
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                    />
                  </label>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Career Objective (Optional) */}
        <Card className="space-y-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Career Objective (Optional)</h2>
            <p className="text-xs text-slate-500">A short statement describing your academic and career direction.</p>
          </div>
          <textarea
            rows={3}
            name="career_objective"
            value={draft.career_objective}
            onChange={(e) => updateDraft((d) => ({ ...d, career_objective: e.target.value }))}
            placeholder="e.g. Specialize in applied machine learning and build accessible educational tools..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
          />
        </Card>

        {saveError && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <AlertCircle size={16} className="shrink-0" aria-hidden />
            <span>{saveError}</span>
          </div>
        )}

        {savedNotice && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          >
            <CheckCircle2 size={16} className="shrink-0" aria-hidden />
            <span>Profile saved successfully.</span>
          </div>
        )}

        <div className="flex justify-end">
          <Button type="submit" disabled={saving}>
            {saving && <Spinner className="h-4 w-4 border-white/40 border-t-white" />}
            {saving ? "Saving..." : "Save profile"}
          </Button>
        </div>
      </form>
    </div>
  );
}
