"use client";
// OWNER: P3. Opportunities list with rule-based compatibility tiers.
// Recomputed on page open and whenever the profile changes. No scores or percentages.
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRight, RotateCcw, UserRound } from "lucide-react";
import { Badge, Button, Card, EmptyState, Select } from "@/components/ui";
import {
  FIELD_LABELS,
  OPPORTUNITY_TYPE_LABELS,
  TARGET_LEVEL_LABELS,
  TIER_LABELS,
  TIERS,
  toOptions,
  type Field,
  type OpportunityType,
  type TargetLevel,
  type Tier,
} from "@/lib/enums";
import { computeProfileCompleteness } from "@/modules/profile/completeness";
import { isExpired } from "@/lib/p3/eligibility";
import { cn, todayISO } from "@/lib/utils";
import { listOpportunities } from "@/repos/opportunities";
import { getProfile } from "@/repos/profile";
import { listSaved } from "@/repos/saved";
import type { CompatibilityResult, Opportunity, Profile } from "@/types";
import { getCompatibilityResults } from "./api";
import { useRefreshOnFocus, useSavedToggle } from "./hooks";
import {
  BookmarkButton,
  DeadlineStatusBadge,
  DeadlineText,
  ErrorNotice,
  errorMessage,
  LoadingBlock,
  TIER_TONES,
  TierBadge,
} from "./ui";

type SortKey = "default" | "deadline" | "newest";
type DeadlineFilter = "all" | "open" | "expired";
const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "default", label: "Tier, then nearest deadline" },
  { value: "deadline", label: "Nearest deadline" },
  { value: "newest", label: "Newest" },
];

interface Filters {
  type: OpportunityType | "";
  level: TargetLevel | "";
  field: Field | "";
  tier: Tier | "";
  deadline: DeadlineFilter;
}
const NO_FILTERS: Filters = { type: "", level: "", field: "", tier: "", deadline: "all" };

interface Row {
  opp: Opportunity;
  result: CompatibilityResult;
}

/** The most useful single line to show on a card: why it is not (yet) eligible. */
function headline(result: CompatibilityResult): string | null {
  if (result.tier === "eligible") return null;
  const first = result.results.find((r) => r.status === (result.tier === "not_compatible" ? "not_met" : "unknown"));
  return first?.message ?? null;
}

export function CompatibilityView() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [sort, setSort] = useState<SortKey>("default");
  const saved = useSavedToggle();
  const { setFromRows } = saved;

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [prof, opps, savedRows] = await Promise.all([getProfile(), listOpportunities(), listSaved()]);
      setProfile(prof);
      setOpportunities(opps);
      setFromRows(savedRows);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [setFromRows]);

  useEffect(() => {
    void load();
  }, [load]);

  // Profile edited in another tab, or the user comes back to this page: refetch it and recompute.
  const refreshProfile = useCallback(() => {
    getProfile()
      .then(setProfile)
      .catch(() => {
        /* keep the last good profile; the page already loaded */
      });
  }, []);
  useRefreshOnFocus(refreshProfile);

  // All opportunities (including expired) are evaluated; rows arrive sorted by tier, then nearest deadline.
  const rows = useMemo<Row[]>(() => {
    const byId = new Map(opportunities.map((o) => [o.id, o]));
    return getCompatibilityResults(profile, opportunities).flatMap((result) => {
      const opp = byId.get(result.opportunity_id);
      return opp ? [{ opp, result }] : [];
    });
  }, [profile, opportunities]);

  const today = todayISO();

  const tierCounts = useMemo(() => {
    const counts: Record<Tier, number> = { eligible: 0, needs_info: 0, not_compatible: 0 };
    rows.forEach((r) => counts[r.result.tier]++);
    return counts;
  }, [rows]);

  const deadlineCounts = useMemo(() => {
    let open = 0;
    let expired = 0;
    for (const r of rows) {
      if (isExpired(r.opp, today)) expired++;
      else open++;
    }
    return { all: rows.length, open, expired };
  }, [rows, today]);

  const visible = useMemo(() => {
    const list = rows.filter(({ opp, result }) => {
      if (filters.type && opp.type !== filters.type) return false;
      if (filters.level && opp.academic_level !== filters.level) return false;
      if (filters.field && opp.field !== filters.field) return false;
      if (filters.tier && result.tier !== filters.tier) return false;
      if (filters.deadline === "open" && isExpired(opp, today)) return false;
      if (filters.deadline === "expired" && !isExpired(opp, today)) return false;
      return true;
    });
    if (sort === "deadline") list.sort((a, b) => a.opp.deadline.localeCompare(b.opp.deadline));
    if (sort === "newest") {
      list.sort((a, b) => b.opp.created_at.localeCompare(a.opp.created_at) || a.opp.deadline.localeCompare(b.opp.deadline));
    }
    return list;
  }, [rows, filters, sort, today]);

  const completeness = useMemo(() => computeProfileCompleteness(profile), [profile]);
  const filtersActive =
    Boolean(filters.type || filters.level || filters.field || filters.tier) || filters.deadline !== "all";
  const setFilter = <K extends keyof Filters>(key: K, value: Filters[K]) => setFilters((f) => ({ ...f, [key]: value }));

  if (loading) return <LoadingBlock label="Checking your compatibility…" />;
  if (error) {
    return (
      <div className="mx-auto max-w-3xl">
        <ErrorNotice title="We couldn't load opportunities" message={error} onRetry={load} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Opportunities</h1>
        <p className="mt-1 text-sm text-slate-600">
          Scholarships and internships checked against your profile. Results update whenever your profile changes.
        </p>
      </div>

      {!completeness.isRequiredComplete && (
        <Card className="flex flex-wrap items-center justify-between gap-3 border-amber-200 bg-amber-50">
          <div className="text-sm text-amber-900">
            <p className="font-medium">Complete your profile for accurate results</p>
            <p className="mt-0.5 text-amber-800">
              Missing: {completeness.missingRequired.join(", ")}. Requirements that depend on these show as &ldquo;
              {TIER_LABELS.needs_info}&rdquo; until you add them.
            </p>
          </div>
          <Link
            href="/profile"
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <UserRound size={15} /> Complete profile
          </Link>
        </Card>
      )}

      <Card className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Select
            label="Type"
            name="filter-type"
            placeholder="All types"
            options={toOptions(OPPORTUNITY_TYPE_LABELS)}
            value={filters.type}
            onChange={(e) => setFilter("type", e.target.value as Filters["type"])}
          />
          <Select
            label="Academic level"
            name="filter-level"
            placeholder="All levels"
            options={toOptions(TARGET_LEVEL_LABELS)}
            value={filters.level}
            onChange={(e) => setFilter("level", e.target.value as Filters["level"])}
          />
          <Select
            label="Field"
            name="filter-field"
            placeholder="All fields"
            options={toOptions(FIELD_LABELS)}
            value={filters.field}
            onChange={(e) => setFilter("field", e.target.value as Filters["field"])}
          />
          <Select
            label="Compatibility"
            name="filter-tier"
            placeholder="All tiers"
            options={toOptions(TIER_LABELS)}
            value={filters.tier}
            onChange={(e) => setFilter("tier", e.target.value as Filters["tier"])}
          />
          <Select
            label="Sort by"
            name="sort"
            options={SORT_OPTIONS}
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by deadline status">
              {(
                [
                  { value: "all", label: `All (${deadlineCounts.all})` },
                  { value: "open", label: `Open Only (${deadlineCounts.open})` },
                  { value: "expired", label: `Past Deadline (${deadlineCounts.expired})` },
                ] as const
              ).map((tab) => {
                const active = filters.deadline === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter("deadline", tab.value)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500",
                      active
                        ? "border-indigo-600 bg-indigo-600 text-white"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
                    )}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
          {filtersActive && (
            <Button type="button" variant="ghost" onClick={() => setFilters(NO_FILTERS)}>
              <RotateCcw size={15} /> Clear filters
            </Button>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
          <span>
            Showing {visible.length} of {rows.length} {rows.length === 1 ? "opportunity" : "opportunities"}
          </span>
          {TIERS.map((t) => (
            <Badge key={t} tone={TIER_TONES[t]}>
              {tierCounts[t]} {TIER_LABELS[t]}
            </Badge>
          ))}
        </div>
      </Card>

      {saved.error && <ErrorNotice title={saved.error} />}

      {rows.length === 0 ? (
        <EmptyState
          title="No opportunities right now"
          description="New scholarships and internships are added regularly. Check back soon."
        />
      ) : visible.length === 0 ? (
        <EmptyState
          title="No opportunities match these filters"
          description="Try removing a filter to see more results."
          action={
            <Button type="button" variant="secondary" onClick={() => setFilters(NO_FILTERS)}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {visible.map(({ opp, result }) => {
            const reason = headline(result);
            return (
              <li key={opp.id}>
                <Card className="flex h-full flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <TierBadge tier={result.tier} />
                      <DeadlineStatusBadge deadline={opp.deadline} />
                      <Badge>{OPPORTUNITY_TYPE_LABELS[opp.type]}</Badge>
                    </div>
                    <BookmarkButton
                      compact
                      saved={saved.savedIds.has(opp.id)}
                      pending={saved.pending.has(opp.id)}
                      onToggle={() => void saved.toggle(opp.id)}
                    />
                  </div>
                  <div className="min-w-0">
                    <Link href={`/compatibility/${opp.id}`} className="font-semibold text-slate-900 hover:text-indigo-700">
                      {opp.title}
                    </Link>
                    <p className="text-sm text-slate-600">{opp.organization}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {TARGET_LEVEL_LABELS[opp.academic_level]} · {FIELD_LABELS[opp.field]}
                    </p>
                  </div>
                  {reason && <p className="text-sm text-slate-600">{reason}</p>}
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <DeadlineText deadline={opp.deadline} />
                    <Link
                      href={`/compatibility/${opp.id}`}
                      className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-800"
                    >
                      View details <ArrowRight size={14} />
                    </Link>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
