// OWNER: P4. Shared reminder selector used by both Tracker and Dashboard (keep signature stable).
import { EVENT_TYPE_LABELS, type EventType } from "@/lib/enums";
import { todayISO } from "@/lib/utils";
import type { ApplicationEvent, TrackedApplication } from "@/types";

export interface ReminderItem {
  id: string;
  kind: "deadline" | "event";
  title: string;
  subtitle: string;
  dueAt: string; // YYYY-MM-DD or full ISO timestamp
  daysRemaining: number;
  applicationId?: string;
  eventType?: EventType;
}

const CLOSED_STATUSES = new Set(["accepted", "rejected", "withdrawn"]);

function toLocalYmd(value: string): string | null {
  const trimmed = value.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const [y, m, d] = trimmed.split("-").map(Number);
    const check = new Date(Date.UTC(y, m - 1, d));
    if (
      Number.isNaN(check.getTime()) ||
      check.getUTCFullYear() !== y ||
      check.getUTCMonth() !== m - 1 ||
      check.getUTCDate() !== d
    ) {
      return null;
    }
    return trimmed;
  }
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return null;
  const y = parsed.getFullYear();
  const m = String(parsed.getMonth() + 1).padStart(2, "0");
  const d = String(parsed.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function dayDiffFromToday(isoDateOrTimestamp: string, today: string): number | null {
  const targetDay = toLocalYmd(isoDateOrTimestamp);
  if (!targetDay) return null;
  const a = new Date(`${today}T00:00:00Z`).getTime();
  const b = new Date(`${targetDay}T00:00:00Z`).getTime();
  if (Number.isNaN(a) || Number.isNaN(b)) return null;
  return Math.round((b - a) / (1000 * 60 * 60 * 24));
}

export function selectDueWithin7Days(
  applications: TrackedApplication[],
  events: ApplicationEvent[],
  windowDays = 7,
): ReminderItem[] {
  const today = todayISO();
  const items: ReminderItem[] = [];
  const appById = new Map(applications.map((a) => [a.id, a]));

  for (const app of applications) {
    if (!app.deadline || CLOSED_STATUSES.has(app.status)) continue;
    const diff = dayDiffFromToday(app.deadline, today);
    if (diff !== null && diff >= 0 && diff <= windowDays) {
      items.push({
        id: `deadline-${app.id}`,
        kind: "deadline",
        title: app.title,
        subtitle: `${app.organization} · Application deadline`,
        dueAt: app.deadline,
        daysRemaining: diff,
        applicationId: app.id,
      });
    }
  }

  for (const ev of events) {
    const diff = dayDiffFromToday(ev.event_at, today);
    if (diff !== null && diff >= 0 && diff <= windowDays) {
      const parentApp = appById.get(ev.application_id);
      items.push({
        id: `event-${ev.id}`,
        kind: "event",
        title: parentApp
          ? `${EVENT_TYPE_LABELS[ev.type]}: ${parentApp.title}`
          : EVENT_TYPE_LABELS[ev.type],
        subtitle: ev.note?.trim() || (parentApp ? parentApp.organization : "Scheduled event"),
        dueAt: ev.event_at,
        daysRemaining: diff,
        applicationId: ev.application_id,
        eventType: ev.type,
      });
    }
  }

  return items.sort(
    (a, b) => a.daysRemaining - b.daysRemaining || a.dueAt.localeCompare(b.dueAt),
  );
}

export const selectDueWithinSevenDays = selectDueWithin7Days;
