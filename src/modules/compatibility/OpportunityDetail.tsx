"use client";
// OWNER: P3. One opportunity: per-requirement results, explanation, required documents, bookmark.
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, ExternalLink, ScrollText, UserRound } from "lucide-react";
import { Badge, Card, EmptyState } from "@/components/ui";
import { FIELD_LABELS, OPPORTUNITY_TYPE_LABELS, TARGET_LEVEL_LABELS } from "@/lib/enums";
import { isExpired, requirementLabel } from "@/lib/p3/eligibility";
import { todayISO } from "@/lib/utils";
import { getOpportunity } from "@/repos/opportunities";
import { getProfile } from "@/repos/profile";
import { listSaved } from "@/repos/saved";
import type { Opportunity, Profile } from "@/types";
import { getCompatibilityResult } from "./api";
import { ExplainPanel } from "./ExplainPanel";
import { useRefreshOnFocus, useSavedToggle } from "./hooks";
import { RequiredDocumentsCheck } from "./RequiredDocumentsCheck";
import {
  BookmarkButton,
  DeadlineStatusBadge,
  DeadlineText,
  ErrorNotice,
  errorMessage,
  LoadingBlock,
  StatusIcon,
  TIER_DESCRIPTIONS,
  TierBadge,
} from "./ui";

const BackLink = () => (
  <Link href="/compatibility" className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900">
    <ArrowLeft size={15} /> All opportunities
  </Link>
);

export function OpportunityDetail({ id }: { id: string }) {
  const [opportunity, setOpportunity] = useState<Opportunity | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const saved = useSavedToggle();
  const { setFromRows } = saved;

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [opp, prof, savedRows] = await Promise.all([getOpportunity(id), getProfile(), listSaved()]);
      setOpportunity(opp);
      setProfile(prof);
      setFromRows(savedRows);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id, setFromRows]);

  useEffect(() => {
    void load();
  }, [load]);

  const refreshProfile = useCallback(() => {
    getProfile()
      .then(setProfile)
      .catch(() => {
        /* keep the last good profile */
      });
  }, []);
  useRefreshOnFocus(refreshProfile);

  const result = useMemo(() => (opportunity ? getCompatibilityResult(profile, opportunity) : null), [profile, opportunity]);

  if (loading) return <LoadingBlock label="Checking this opportunity…" />;
  if (error) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <BackLink />
        <ErrorNotice title="We couldn't load this opportunity" message={error} onRetry={load} />
      </div>
    );
  }
  if (!opportunity || !result) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <BackLink />
        <EmptyState
          title="Opportunity not found"
          description="It may have been removed. Browse the list to find other scholarships and internships."
        />
      </div>
    );
  }

  const expired = isExpired(opportunity, todayISO());
  const hasUnknown = result.results.some((r) => r.status === "unknown");

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <BackLink />

      <Card className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <TierBadge tier={result.tier} />
              <DeadlineStatusBadge deadline={opportunity.deadline} />
              <Badge>{OPPORTUNITY_TYPE_LABELS[opportunity.type]}</Badge>
              <Badge tone="blue">{TARGET_LEVEL_LABELS[opportunity.academic_level]}</Badge>
              <Badge>{FIELD_LABELS[opportunity.field]}</Badge>
            </div>
            <h1 className="text-2xl font-bold text-slate-900">{opportunity.title}</h1>
            <p className="text-slate-600">{opportunity.organization}</p>
            <DeadlineText deadline={opportunity.deadline} />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <BookmarkButton
              saved={saved.savedIds.has(opportunity.id)}
              pending={saved.pending.has(opportunity.id)}
              onToggle={() => void saved.toggle(opportunity.id)}
            />
            <Link
              href={`/tailored-letter?opportunityId=${opportunity.id}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-100"
            >
              <ScrollText size={15} /> Generate Specialized Letter
            </Link>
            {opportunity.official_url && (
              <a
                href={opportunity.official_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                Official page <ExternalLink size={15} />
              </a>
            )}
          </div>
        </div>
        {saved.error && <ErrorNotice title={saved.error} />}
      </Card>

      {expired && (
        <Card className="border-amber-200 bg-amber-50 text-sm text-amber-900">
          The deadline for this opportunity has passed. You can still review its requirements and compatibility below
          for reference.
        </Card>
      )}

      <Card className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-base font-semibold text-slate-900">Your compatibility</h2>
          <TierBadge tier={result.tier} />
        </div>
        <p className="text-sm text-slate-600">{TIER_DESCRIPTIONS[result.tier]}</p>

        <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
          {result.results.map((r, i) => (
            <li key={i} className="flex items-start gap-3 p-3">
              <StatusIcon status={r.status} className="mt-0.5" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-900">{requirementLabel(r.requirement, opportunity)}</p>
                <p className="text-sm text-slate-600">{r.message}</p>
              </div>
            </li>
          ))}
        </ul>

        {hasUnknown && (
          <Link href="/profile" className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:underline">
            <UserRound size={15} /> Add the missing information to your profile
          </Link>
        )}

        <ExplainPanel opportunity={opportunity} result={result} />
      </Card>

      <RequiredDocumentsCheck opportunity={opportunity} />
    </div>
  );
}
