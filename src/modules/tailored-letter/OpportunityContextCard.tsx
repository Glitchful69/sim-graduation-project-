"use client";
import Link from "next/link";
import { Building2, CheckCircle2, Compass, ExternalLink, Globe, Sparkles } from "lucide-react";
import { Badge, Card } from "@/components/ui";
import { FIELD_LABELS, OPPORTUNITY_TYPE_LABELS, TARGET_LEVEL_LABELS } from "@/lib/enums";
import { DeadlineText } from "@/modules/compatibility/ui";
import type { Opportunity } from "@/types";
import {
  extractKeyRequirements,
  extractPreferredQualifications,
  inferOpportunityCountry,
} from "./opportunity-meta";

interface OpportunityContextCardProps {
  opportunity: Opportunity | null;
}

export function OpportunityContextCard({ opportunity }: OpportunityContextCardProps) {
  if (!opportunity) {
    return (
      <Card className="border-dashed border-slate-300 bg-slate-50/70">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-white p-2 text-slate-400 shadow-xs">
            <Compass size={18} />
          </div>
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-slate-800">Live Opportunity Context</h2>
            <p className="text-xs leading-relaxed text-slate-500">
              Select a scholarship or internship above to preview its organization, country, target level, and key
              requirements that the AI will tailor your letter to.
            </p>
          </div>
        </div>
      </Card>
    );
  }

  const country = inferOpportunityCountry(opportunity);
  const mandatory = extractKeyRequirements(opportunity);
  const preferred = extractPreferredQualifications(opportunity);

  return (
    <Card className="space-y-4 border-indigo-200/80 bg-gradient-to-br from-white to-indigo-50/30">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-indigo-700">
          <Sparkles size={13} aria-hidden /> Tailoring context
        </div>
        <div className="flex items-center gap-3 text-xs">
          <Link
            href={`/compatibility/${opportunity.id}`}
            className="font-medium text-indigo-600 hover:underline"
          >
            Full details
          </Link>
          <a
            href={opportunity.official_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900"
          >
            Official page <ExternalLink size={12} />
          </a>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge tone={opportunity.type === "scholarship" ? "blue" : "green"}>
            {OPPORTUNITY_TYPE_LABELS[opportunity.type]}
          </Badge>
          <Badge>{TARGET_LEVEL_LABELS[opportunity.academic_level]}</Badge>
          <Badge>{FIELD_LABELS[opportunity.field]}</Badge>
          <Badge tone="neutral" className="gap-1">
            <Globe size={11} aria-hidden /> {country}
          </Badge>
        </div>

        <h3 className="text-lg font-bold leading-snug text-slate-900">{opportunity.title}</h3>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <Building2 size={13} className="shrink-0 text-slate-400" aria-hidden />
            {opportunity.organization}
          </span>
          <DeadlineText deadline={opportunity.deadline} className="text-xs" />
        </div>
      </div>

      <div className="space-y-2.5 border-t border-slate-200/80 pt-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Key requirements &amp; focus</p>
        {mandatory.length > 0 ? (
          <ul className="space-y-1.5">
            {mandatory.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-indigo-600" aria-hidden />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-slate-500">No rigid grade or language cutoffs encoded — review notes below.</p>
        )}

        {preferred.length > 0 && (
          <div className="space-y-1 pt-1">
            <p className="text-[11px] font-medium text-slate-500">Program highlights:</p>
            <ul className="list-disc space-y-1 pl-4 text-xs text-slate-600">
              {preferred.slice(0, 3).map((note, idx) => (
                <li key={idx}>{note}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Card>
  );
}
