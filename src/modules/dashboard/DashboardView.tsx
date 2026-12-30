"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { format, isValid, parseISO } from "date-fns";
import {
  AlertCircle,
  ArrowRight,
  Bookmark,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Compass,
  FileText,
  FolderOpen,
  PenLine,
  Sparkles,
  UserRound,
} from "lucide-react";
import { Badge, Button, Card, EmptyState, Spinner } from "@/components/ui";
import { DOC_TYPE_LABELS, FIELD_LABELS, OPPORTUNITY_TYPE_LABELS, TRACKER_STATUS_LABELS } from "@/lib/enums";
import { todayISO } from "@/lib/utils";
import { computeProfileCompleteness } from "@/modules/profile/completeness";
import { listOpportunities } from "@/repos/opportunities";
import { listDocuments, listPackages } from "@/repos/packages";
import { getProfile } from "@/repos/profile";
import { listSaved } from "@/repos/saved";
import { listApplications, listEvents } from "@/repos/tracker";
import type {
  ApplicationEvent,
  ApplicationPackage,
  Document,
  Opportunity,
  Profile,
  SavedOpportunity,
  TrackedApplication,
} from "@/types";
import { getCompatibilityResultsSafe } from "./compatibility-adapter";
import { selectDueWithinSevenDays } from "./reminders-adapter";

interface ActivityItem {
  id: string;
  timestamp: string;
  label: string;
  detail: string;
  href: string;
}

async function safeRepoCall<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch {
    // Gracefully fall back while sibling repos (P3/P4) are still stubbed or unavailable.
    return fallback;
  }
}

function formatDateLabel(iso: string): string {
  const parsed = parseISO(iso);
  if (!isValid(parsed)) return iso;
  return format(parsed, "MMM d, yyyy");
}

function formatDueBadge(days: number): string {
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  return `In ${days} days`;
}

const QUICK_LINKS = [
  { href: "/compatibility", label: "Explore Opportunities", description: "Filter & check eligibility", icon: Compass },
  { href: "/workspace", label: "My Applications", description: "Manage packages & PDFs", icon: FolderOpen },
  { href: "/cv-builder", label: "CV Builder", description: "Build or export your CV", icon: FileText },
  { href: "/letter-assistant", label: "Letter Assistant", description: "Draft motivation letters", icon: PenLine },
  { href: "/ai-review", label: "AI Review", description: "Feedback on CV or letter", icon: Sparkles },
  { href: "/tracker", label: "Application Tracker", description: "Deadlines & interviews", icon: ClipboardList },
];

export function DashboardView() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [saved, setSaved] = useState<SavedOpportunity[]>([]);
  const [packages, setPackages] = useState<ApplicationPackage[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [applications, setApplications] = useState<TrackedApplication[]>([]);
  const [events, setEvents] = useState<ApplicationEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [prof, opps, savedRows, pkgRows, docRows, appRows, eventRows] = await Promise.all([
        getProfile(),
        listOpportunities(),
        safeRepoCall(listSaved, []),
        safeRepoCall(listPackages, []),
        safeRepoCall(() => listDocuments(), []),
        safeRepoCall(listApplications, []),
        safeRepoCall(() => listEvents(), []),
      ]);

      setProfile(prof);
      setOpportunities(opps);
      setSaved(savedRows);
      setPackages(pkgRows);
      setDocuments(docRows);
      setApplications(appRows);
      setEvents(eventRows);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const completeness = useMemo(() => computeProfileCompleteness(profile), [profile]);

  const submittedCount = useMemo(
    () => applications.filter((a) => a.submitted_at !== null).length,
    [applications],
  );

  const topEligible = useMemo(() => {
    if (!completeness.isRequiredComplete) return [];
    const today = todayISO();
    const openOpportunities = opportunities.filter((o) => o.deadline >= today);
    const results = getCompatibilityResultsSafe(profile, openOpportunities);
    const eligibleIds = new Set(results.filter((r) => r.tier === "eligible").map((r) => r.opportunity_id));
    return openOpportunities
      .filter((o) => eligibleIds.has(o.id))
      .slice()
      .sort((a, b) => a.deadline.localeCompare(b.deadline))
      .slice(0, 5);
  }, [completeness.isRequiredComplete, profile, opportunities]);

  const dueSoon = useMemo(
    () => selectDueWithinSevenDays(applications, events, 7),
    [applications, events],
  );

  const recentActivity = useMemo<ActivityItem[]>(() => {
    const oppMap = new Map(opportunities.map((o) => [o.id, o]));
    const items: ActivityItem[] = [];

    for (const app of applications) {
      const history = Array.isArray(app.status_history) ? app.status_history : [];
      for (const entry of history) {
        items.push({
          id: `status-${app.id}-${entry.status}-${entry.changed_at}`,
          timestamp: entry.changed_at,
          label: `${app.title} — ${TRACKER_STATUS_LABELS[entry.status]}`,
          detail: app.organization,
          href: "/tracker",
        });
      }
    }

    for (const s of saved) {
      const opp = oppMap.get(s.opportunity_id);
      items.push({
        id: `saved-${s.opportunity_id}-${s.created_at}`,
        timestamp: s.created_at,
        label: `Saved ${opp?.title ?? "opportunity"}`,
        detail: opp?.organization ?? "Bookmarked opportunity",
        href: opp ? `/compatibility/${opp.id}` : "/compatibility",
      });
    }

    for (const doc of documents) {
      items.push({
        id: `doc-${doc.id}`,
        timestamp: doc.created_at,
        label: `Added ${DOC_TYPE_LABELS[doc.doc_type]}: ${doc.title}`,
        detail: doc.source === "generated" ? "Created in SIMS" : "Uploaded PDF",
        href: "/workspace",
      });
    }

    return items.sort((a, b) => b.timestamp.localeCompare(a.timestamp)).slice(0, 5);
  }, [applications, saved, documents, opportunities]);

  if (loading) {
    return (
      <div className="flex min-h-[45vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (error) {
    return (
      <Card className="mx-auto max-w-3xl space-y-3 border-red-200 bg-red-50">
        <div className="flex items-center gap-2 text-red-800">
          <AlertCircle size={18} />
          <h1 className="font-semibold">Unable to load dashboard</h1>
        </div>
        <p className="text-sm text-red-700">{error}</p>
        <Button type="button" variant="secondary" onClick={load}>
          Try again
        </Button>
      </Card>
    );
  }

  const displayName = profile?.full_name?.trim() || "Student";

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Welcome + Completeness Bar */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Welcome back, {displayName}</h1>
            <p className="mt-1 text-sm text-slate-600">
              Here is an overview of your eligibility, deadlines, and application workspace.
            </p>
          </div>
          <Link
            href="/profile"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            <UserRound size={15} />
            {completeness.isRequiredComplete ? "Update profile" : "Complete profile"}
          </Link>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-700">
            <span>Profile completeness ({completeness.completedCount}/{completeness.totalCount} sections)</span>
            <span className="font-semibold text-indigo-700">{completeness.percentage}%</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-300"
              style={{ width: `${completeness.percentage}%` }}
            />
          </div>
          {!completeness.isRequiredComplete && (
            <p className="text-xs text-amber-700">
              Missing required fields: {completeness.missingRequired.join(", ")}.
            </p>
          )}
        </div>
      </Card>

      {/* 4 Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/compatibility" className="block">
          <Card className="h-full transition hover:border-indigo-300">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-sm font-medium">Saved opportunities</span>
              <Bookmark size={18} className="text-indigo-600" />
            </div>
            <p className="mt-2 text-3xl font-bold text-slate-900">{saved.length}</p>
          </Card>
        </Link>

        <Link href="/workspace" className="block">
          <Card className="h-full transition hover:border-indigo-300">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-sm font-medium">Application packages</span>
              <FolderOpen size={18} className="text-indigo-600" />
            </div>
            <p className="mt-2 text-3xl font-bold text-slate-900">{packages.length}</p>
          </Card>
        </Link>

        <Link href="/tracker" className="block">
          <Card className="h-full transition hover:border-indigo-300">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-sm font-medium">Tracked applications</span>
              <ClipboardList size={18} className="text-indigo-600" />
            </div>
            <p className="mt-2 text-3xl font-bold text-slate-900">{applications.length}</p>
          </Card>
        </Link>

        <Link href="/tracker" className="block">
          <Card className="h-full transition hover:border-indigo-300">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-sm font-medium">Submitted</span>
              <CheckCircle2 size={18} className="text-emerald-600" />
            </div>
            <p className="mt-2 text-3xl font-bold text-slate-900">{submittedCount}</p>
          </Card>
        </Link>
      </div>

      {/* Main 2-column grid: Top Eligible Opportunities + Due within 7 days */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Top Eligible Opportunities</h2>
              <p className="text-xs text-slate-500">Soonest deadlines matching your profile.</p>
            </div>
            <Link
              href="/compatibility"
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-800"
            >
              See all <ArrowRight size={13} />
            </Link>
          </div>

          {!completeness.isRequiredComplete ? (
            <EmptyState
              title="Complete your profile to unlock matches"
              description={`Add your ${completeness.missingRequired.join(", ")} so SIMS can identify scholarships and internships you are eligible for.`}
              action={
                <Link
                  href="/profile"
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  Complete your profile
                </Link>
              }
            />
          ) : topEligible.length === 0 ? (
            <EmptyState
              title="No fully eligible opportunities right now"
              description="Check the Compatibility Explorer to review opportunities marked 'Needs more information'—adding a language test or checking details may unlock more matches."
              action={
                <Link
                  href="/compatibility"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
                >
                  Browse opportunities
                </Link>
              }
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {topEligible.map((opp) => (
                <div key={opp.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="green">Eligible</Badge>
                      <Badge tone="neutral">{OPPORTUNITY_TYPE_LABELS[opp.type]}</Badge>
                      <span className="text-xs text-slate-500">{FIELD_LABELS[opp.field]}</span>
                    </div>
                    <Link
                      href={`/compatibility/${opp.id}`}
                      className="block truncate font-medium text-slate-900 hover:text-indigo-700"
                    >
                      {opp.title}
                    </Link>
                    <p className="text-xs text-slate-500">{opp.organization}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-medium text-slate-700">
                      Due {formatDateLabel(opp.deadline)}
                    </span>
                    <Link
                      href={`/compatibility/${opp.id}`}
                      className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-50"
                    >
                      Inspect
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Due within 7 days */}
        <Card className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CalendarClock size={18} className="text-amber-600" />
              <h2 className="text-base font-semibold text-slate-900">Due Within 7 Days</h2>
            </div>
            <Link href="/tracker" className="text-xs font-medium text-indigo-600 hover:text-indigo-800">
              Tracker
            </Link>
          </div>

          {dueSoon.length === 0 ? (
            <EmptyState
              title="Nothing due in the next 7 days"
              description="Upcoming application deadlines and scheduled interviews within 7 days appear here."
              action={
                <Link
                  href="/tracker"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:underline"
                >
                  Open tracker
                </Link>
              }
            />
          ) : (
            <ul className="space-y-3">
              {dueSoon.map((item) => (
                <li key={item.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone={item.daysRemaining <= 2 ? "red" : "amber"}>
                      {formatDueBadge(item.daysRemaining)}
                    </Badge>
                    <span className="text-xs text-slate-500">{formatDateLabel(item.dueAt)}</span>
                  </div>
                  <p className="mt-1.5 text-sm font-medium text-slate-900">{item.title}</p>
                  <p className="text-xs text-slate-500">{item.subtitle}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* Bottom 2-column grid: Quick Links + Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="space-y-4 lg:col-span-2">
          <h2 className="text-base font-semibold text-slate-900">Quick Links</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {QUICK_LINKS.map(({ href, label, description, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="flex items-start gap-3 rounded-lg border border-slate-200 p-3 transition hover:border-indigo-300 hover:bg-indigo-50/40"
              >
                <span className="mt-0.5 rounded-md bg-indigo-50 p-2 text-indigo-700">
                  <Icon size={16} />
                </span>
                <div>
                  <p className="text-sm font-medium text-slate-900">{label}</p>
                  <p className="text-xs text-slate-500">{description}</p>
                </div>
              </Link>
            ))}
          </div>
        </Card>

        <Card className="space-y-4">
          <h2 className="text-base font-semibold text-slate-900">Recent Activity</h2>
          {recentActivity.length === 0 ? (
            <EmptyState
              title="No recent activity yet"
              description="Save opportunities, create documents, or update tracked applications to see your latest activity here."
            />
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentActivity.map((act) => (
                <li key={act.id} className="py-2.5 first:pt-0 last:pb-0">
                  <Link href={act.href} className="block hover:text-indigo-700">
                    <p className="text-sm font-medium text-slate-900">{act.label}</p>
                    <p className="text-xs text-slate-500">
                      {act.detail} · {formatDateLabel(act.timestamp)}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
