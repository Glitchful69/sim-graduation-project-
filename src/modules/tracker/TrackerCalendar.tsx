"use client";

import { useMemo, useState } from "react";
import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";
import { Calendar as CalendarIcon } from "lucide-react";
import { Badge, Button, Card, EmptyState } from "@/components/ui";
import { EVENT_TYPE_LABELS } from "@/lib/enums";
import type { ApplicationEvent, TrackedApplication } from "@/types";

interface ScheduleItem {
  id: string;
  kind: "deadline" | "event";
  dateKey: string; // YYYY-MM-DD (local for events, exact for deadlines)
  sortAt: string;
  title: string;
  subtitle: string;
  timeLabel?: string;
  applicationId: string;
  badgeLabel: string;
  badgeTone: "amber" | "blue" | "green";
}

function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseYmdLocal(ymd: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return null;
  const [y, m, d] = ymd.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  if (
    Number.isNaN(date.getTime()) ||
    date.getFullYear() !== y ||
    date.getMonth() !== m - 1 ||
    date.getDate() !== d
  ) {
    return null;
  }
  return date;
}

function formatReadableDate(ymd: string): string {
  const parsed = parseYmdLocal(ymd);
  if (!parsed) return ymd;
  return parsed.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function TrackerCalendar({
  applications,
  events,
  onSelectApplication,
}: {
  applications: TrackedApplication[];
  events: ApplicationEvent[];
  onSelectApplication: (applicationId: string) => void;
}) {
  const [month, setMonth] = useState<Date>(() => new Date());
  const [selectedDay, setSelectedDay] = useState<Date | undefined>(undefined);

  const scheduleItems = useMemo<ScheduleItem[]>(() => {
    const appMap = new Map(applications.map((a) => [a.id, a]));
    const items: ScheduleItem[] = [];

    for (const app of applications) {
      if (!app.deadline) continue;
      const dateKey = app.deadline.trim().slice(0, 10);
      if (!parseYmdLocal(dateKey)) continue;
      items.push({
        id: `cal-deadline-${app.id}`,
        kind: "deadline",
        dateKey,
        sortAt: `${dateKey}T23:59:59`,
        title: app.title,
        subtitle: app.organization,
        applicationId: app.id,
        badgeLabel: "Deadline",
        badgeTone: "amber",
      });
    }

    for (const ev of events) {
      const parsed = new Date(ev.event_at);
      if (Number.isNaN(parsed.getTime())) continue;
      const dateKey = toLocalDateKey(parsed);
      const parent = appMap.get(ev.application_id);
      const timeLabel = parsed.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      });
      items.push({
        id: `cal-event-${ev.id}`,
        kind: "event",
        dateKey,
        sortAt: ev.event_at,
        title: parent ? parent.title : EVENT_TYPE_LABELS[ev.type],
        subtitle: ev.note?.trim() || (parent ? parent.organization : "Scheduled event"),
        timeLabel,
        applicationId: ev.application_id,
        badgeLabel: EVENT_TYPE_LABELS[ev.type],
        badgeTone: ev.type === "interview" ? "green" : "blue",
      });
    }

    return items.sort((a, b) => a.sortAt.localeCompare(b.sortAt));
  }, [applications, events]);

  const deadlineDates = useMemo(
    () =>
      scheduleItems
        .filter((item) => item.kind === "deadline")
        .map((item) => parseYmdLocal(item.dateKey))
        .filter((d): d is Date => d !== null),
    [scheduleItems],
  );

  const eventDates = useMemo(
    () =>
      scheduleItems
        .filter((item) => item.kind === "event")
        .map((item) => parseYmdLocal(item.dateKey))
        .filter((d): d is Date => d !== null),
    [scheduleItems],
  );

  const selectedDateKey = selectedDay ? toLocalDateKey(selectedDay) : null;

  const visibleItems = useMemo(() => {
    if (!selectedDateKey) return scheduleItems;
    return scheduleItems.filter((item) => item.dateKey === selectedDateKey);
  }, [scheduleItems, selectedDateKey]);

  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CalendarIcon size={18} className="text-indigo-600" />
          <div>
            <h2 className="text-base font-semibold text-slate-900">Deadlines &amp; Events Calendar</h2>
            <p className="text-xs text-slate-500">
              Select a day to filter, or browse the date-sorted schedule beside the calendar.
            </p>
          </div>
        </div>
        {selectedDay && (
          <Button
            type="button"
            variant="ghost"
            className="text-xs"
            onClick={() => setSelectedDay(undefined)}
          >
            Show all dates
          </Button>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Month Calendar */}
        <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-slate-50/70 p-3 sm:p-4 lg:col-span-5">
          <div className="w-full overflow-x-auto">
            <div className="mx-auto w-fit">
              <DayPicker
                mode="single"
                month={month}
                onMonthChange={setMonth}
                selected={selectedDay}
                onSelect={setSelectedDay}
                modifiers={{
                  deadline: deadlineDates,
                  event: eventDates,
                }}
                modifiersStyles={{
                  deadline: {
                    backgroundColor: "#fef3c7",
                    color: "#92400e",
                    fontWeight: 700,
                  },
                  event: {
                    backgroundColor: "#e0e7ff",
                    color: "#3730a3",
                    fontWeight: 700,
                  },
                }}
              />
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-amber-200 ring-1 ring-amber-400" />
              Deadline
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-indigo-200 ring-1 ring-indigo-400" />
              Interview / Follow-up
            </span>
          </div>
        </div>

        {/* Date-sorted list beside calendar */}
        <div className="space-y-3 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-800">
              {selectedDateKey
                ? `Schedule for ${formatReadableDate(selectedDateKey)}`
                : `All Deadlines & Events (${visibleItems.length})`}
            </h3>
          </div>

          {visibleItems.length === 0 ? (
            <EmptyState
              title={selectedDateKey ? "No items on this date" : "No deadlines or events scheduled"}
              description={
                selectedDateKey
                  ? "Pick another highlighted date on the calendar or click 'Show all dates'."
                  : "Add deadlines or interviews to your tracked applications to see them here."
              }
              action={
                selectedDateKey ? (
                  <Button type="button" variant="secondary" onClick={() => setSelectedDay(undefined)}>
                    Show all dates
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <ul className="max-h-[360px] space-y-2.5 overflow-y-auto pr-1">
              {visibleItems.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onSelectApplication(item.applicationId)}
                    className="w-full rounded-lg border border-slate-200 bg-white p-3 text-left transition hover:border-indigo-300 hover:bg-indigo-50/30"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Badge tone={item.badgeTone}>{item.badgeLabel}</Badge>
                        <span className="text-xs font-medium text-slate-700">
                          {formatReadableDate(item.dateKey)}
                          {item.timeLabel ? ` · ${item.timeLabel}` : ""}
                        </span>
                      </div>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-slate-900">{item.title}</p>
                    <p className="text-xs text-slate-500">{item.subtitle}</p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Card>
  );
}
