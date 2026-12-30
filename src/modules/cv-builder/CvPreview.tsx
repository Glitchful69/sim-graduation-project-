"use client";

import { CV_ADDITIONAL_TYPE_LABELS } from "@/lib/enums";
import type { CvAdditionalEntry, CvContent } from "@/types";

function formatRange(start?: string, end?: string): string {
  const s = start?.trim() || "";
  const e = end?.trim() || "";
  if (s && e) return `${s} – ${e}`;
  if (s) return `${s} – Present`;
  if (e) return e;
  return "";
}

function renderAdditional(entry: CvAdditionalEntry, idx: number) {
  const label = CV_ADDITIONAL_TYPE_LABELS[entry.type] ?? "Other";
  if (entry.type === "reference") {
    const name = entry.name?.trim();
    const role = entry.role?.trim();
    const org = entry.organization?.trim();
    if (!name && !role && !org) return null;
    const details = [role, org].filter(Boolean).join(", ");
    return (
      <li key={idx} className="text-sm text-slate-700">
        <span className="font-semibold text-slate-900">{label}: </span>
        <span className="font-medium text-slate-900">{name || "Reference"}</span>
        {details ? ` — ${details}` : ""}
      </li>
    );
  }

  const title = entry.title?.trim();
  const date = entry.date?.trim();
  const desc = entry.description?.trim();
  if (!title && !desc) return null;
  return (
    <li key={idx} className="space-y-0.5 text-sm text-slate-700">
      <div>
        <span className="font-semibold text-slate-900">{label}: </span>
        <span className="font-medium text-slate-900">{title || "Entry"}</span>
        {date ? <span className="text-xs text-slate-500"> ({date})</span> : null}
      </div>
      {desc && <p className="text-xs leading-relaxed text-slate-600">{desc}</p>}
    </li>
  );
}

/**
 * Single text-only CV template (no photo). Empty sections are omitted.
 */
export function CvPreview({ cv }: { cv: CvContent }) {
  const personal = cv?.personal;
  const name = (personal?.full_name ?? "").trim() || "Your Name";
  const contact = [personal?.email, personal?.phone, personal?.location]
    .map((v) => (typeof v === "string" ? v.trim() : ""))
    .filter(Boolean);
  const summary = (personal?.summary ?? "").trim();

  const experience = (Array.isArray(cv?.experience) ? cv.experience : []).filter(
    (e) =>
      Boolean(e) &&
      ((e.title ?? "").trim() || (e.organization ?? "").trim() || (e.description ?? "").trim()),
  );
  const education = (Array.isArray(cv?.education) ? cv.education : []).filter(
    (e) =>
      Boolean(e) &&
      ((e.institution ?? "").trim() || (e.degree ?? "").trim() || (e.details ?? "").trim()),
  );
  const skills = (Array.isArray(cv?.skills) ? cv.skills : [])
    .map((s) => (typeof s === "string" ? s.trim() : ""))
    .filter(Boolean);
  const languages = (Array.isArray(cv?.languages) ? cv.languages : []).filter(
    (l) => Boolean(l) && (l.language ?? "").trim(),
  );
  const additional = (Array.isArray(cv?.additional) ? cv.additional : [])
    .map((entry, idx) => (entry ? renderAdditional(entry, idx) : null))
    .filter(Boolean);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-7 shadow-sm">
      {/* Header */}
      <header className="border-b border-slate-200 pb-4">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">{name}</h2>
        {contact.length > 0 && (
          <p className="mt-1 text-xs text-slate-600">{contact.join("  |  ")}</p>
        )}
      </header>

      <div className="mt-5 space-y-5">
        {summary && (
          <section>
            <h3 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-indigo-800">
              Summary
            </h3>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {summary}
            </p>
          </section>
        )}

        {experience.length > 0 && (
          <section>
            <h3 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-indigo-800">
              Experience
            </h3>
            <div className="mt-2.5 space-y-3">
              {experience.map((exp, idx) => {
                const range = formatRange(exp.start_date, exp.end_date);
                return (
                  <div key={idx}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-900">
                        {[(exp.title ?? "").trim(), (exp.organization ?? "").trim()].filter(Boolean).join(" — ")}
                      </p>
                      {range && <span className="text-xs text-slate-500">{range}</span>}
                    </div>
                    {exp.description?.trim() && (
                      <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-slate-600">
                        {exp.description}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {education.length > 0 && (
          <section>
            <h3 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-indigo-800">
              Education
            </h3>
            <div className="mt-2.5 space-y-3">
              {education.map((edu, idx) => {
                const range = formatRange(edu.start_date, edu.end_date);
                return (
                  <div key={idx}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-900">
                        {[(edu.degree ?? "").trim(), (edu.institution ?? "").trim()].filter(Boolean).join(" — ")}
                      </p>
                      {range && <span className="text-xs text-slate-500">{range}</span>}
                    </div>
                    {edu.details?.trim() && (
                      <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-slate-600">
                        {edu.details}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {skills.length > 0 && (
          <section>
            <h3 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-indigo-800">
              Skills
            </h3>
            <p className="mt-2 text-sm text-slate-700">{skills.join("  •  ")}</p>
          </section>
        )}

        {languages.length > 0 && (
          <section>
            <h3 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-indigo-800">
              Languages
            </h3>
            <p className="mt-2 text-sm text-slate-700">
              {languages
                .map((l) => `${(l.language ?? "").trim()}${l.cefr ? ` (${l.cefr})` : ""}`)
                .join("  •  ")}
            </p>
          </section>
        )}

        {additional.length > 0 && (
          <section>
            <h3 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-indigo-800">
              Additional
            </h3>
            <ul className="mt-2.5 space-y-2">{additional}</ul>
          </section>
        )}
      </div>
    </div>
  );
}
