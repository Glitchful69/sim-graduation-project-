// OWNER: P3. Small presentational pieces shared by the P3 pages.
import { differenceInCalendarDays, format, isValid, parseISO } from "date-fns";
import { Bookmark, BookmarkCheck, CircleAlert, CircleCheck, CircleQuestionMark, CircleX, RotateCcw } from "lucide-react";
import { Badge, Button, Spinner } from "@/components/ui";
import { TIER_LABELS, type RequirementStatus, type Tier } from "@/lib/enums";
import { isExpired } from "@/lib/p3/eligibility";
import { cn, todayISO } from "@/lib/utils";

export const TIER_TONES: Record<Tier, "green" | "amber" | "red"> = {
  eligible: "green",
  needs_info: "amber",
  not_compatible: "red",
};

export const TIER_DESCRIPTIONS: Record<Tier, string> = {
  eligible: "You meet every requirement SIMS can check for this opportunity.",
  needs_info: "Nothing rules you out, but some requirements can't be confirmed from your profile yet.",
  not_compatible: "At least one requirement is not met.",
};

export function TierBadge({ tier, className }: { tier: Tier; className?: string }) {
  return (
    <Badge tone={TIER_TONES[tier]} className={className}>
      {TIER_LABELS[tier]}
    </Badge>
  );
}

const STATUS_TEXT: Record<RequirementStatus, string> = {
  met: "Met",
  not_met: "Not met",
  unknown: "Needs more information",
};

export function StatusIcon({ status, className }: { status: RequirementStatus; className?: string }) {
  const Icon = status === "met" ? CircleCheck : status === "not_met" ? CircleX : CircleQuestionMark;
  const color = status === "met" ? "text-emerald-600" : status === "not_met" ? "text-red-600" : "text-amber-600";
  return <Icon size={18} className={cn("shrink-0", color, className)} aria-label={STATUS_TEXT[status]} role="img" />;
}

export function BookmarkButton({
  saved,
  pending,
  onToggle,
  compact,
}: {
  saved: boolean;
  pending?: boolean;
  onToggle: () => void;
  compact?: boolean;
}) {
  const Icon = saved ? BookmarkCheck : Bookmark;
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={pending}
      aria-pressed={saved}
      aria-label={saved ? "Remove from saved" : "Save opportunity"}
      title={saved ? "Remove from saved" : "Save opportunity"}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg border text-sm font-medium transition disabled:opacity-50",
        compact ? "p-2" : "px-3 py-2",
        saved
          ? "border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
          : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50",
      )}
    >
      <Icon size={16} />
      {!compact && (saved ? "Saved" : "Save")}
    </button>
  );
}

export function ErrorNotice({ title, message, onRetry }: { title: string; message?: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4">
      <div className="flex items-start gap-2 text-red-800">
        <CircleAlert size={18} className="mt-0.5 shrink-0" />
        <div className="min-w-0 flex-1 space-y-1">
          <p className="font-medium">{title}</p>
          {message && <p className="break-words text-sm text-red-700">{message}</p>}
        </div>
      </div>
      {onRetry && (
        <Button type="button" variant="secondary" className="mt-3" onClick={onRetry}>
          <RotateCcw size={15} /> Try again
        </Button>
      )}
    </div>
  );
}

export function LoadingBlock({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex min-h-[30vh] items-center justify-center gap-3 text-sm text-slate-500">
      <Spinner /> {label}
    </div>
  );
}

export function formatDate(iso: string): string {
  const d = parseISO(iso);
  return isValid(d) ? format(d, "MMM d, yyyy") : iso;
}

/** Consistent open vs. past-deadline badge across list and detail views. */
export function DeadlineStatusBadge({ deadline, className }: { deadline: string; className?: string }) {
  const expired = isExpired({ deadline }, todayISO());
  return expired ? (
    <Badge
      tone="neutral"
      className={cn("border border-slate-300 bg-slate-100 text-slate-600", className)}
    >
      Past deadline
    </Badge>
  ) : (
    <Badge
      tone="green"
      className={cn("border border-emerald-200 bg-emerald-50 text-emerald-700", className)}
    >
      Open
    </Badge>
  );
}

/** "Deadline Jan 20, 2027 · in 32 days" */
export function DeadlineText({ deadline, className }: { deadline: string; className?: string }) {
  const d = parseISO(deadline);
  const days = isValid(d) ? differenceInCalendarDays(d, new Date()) : null;
  const when =
    days === null ? "" : days < 0 ? "past deadline" : days === 0 ? "closes today" : days === 1 ? "tomorrow" : `in ${days} days`;
  return (
    <span
      className={cn(
        "text-sm",
        days !== null && days < 0
          ? "text-slate-500"
          : days !== null && days >= 0 && days <= 7
            ? "font-medium text-amber-700"
            : "text-slate-600",
        className,
      )}
    >
      Deadline {formatDate(deadline)}
      {when && ` · ${when}`}
    </span>
  );
}

export function errorMessage(err: unknown, fallback = "Something went wrong. Please try again."): string {
  if (err instanceof Error && err.message) return err.message;
  if (err && typeof err === "object" && "message" in err && typeof err.message === "string") return err.message;
  return fallback;
}
