"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  AlertCircle,
  Bell,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { Badge, Button, Card, EmptyState, Input, Select, Spinner } from "@/components/ui";
import {
  EVENT_TYPES,
  EVENT_TYPE_LABELS,
  TRACKER_STATUSES,
  TRACKER_STATUS_LABELS,
  toOptions,
  type EventType,
  type TrackerStatus,
} from "@/lib/enums";
import { listOpportunities } from "@/repos/opportunities";
import { listPackages } from "@/repos/packages";
import {
  addEvent,
  confirmSubmission,
  createApplication,
  deleteEvent,
  listApplications,
  listEvents,
  updateNotes,
  updateStatus,
} from "@/repos/tracker";
import type {
  ApplicationEvent,
  ApplicationPackage,
  Opportunity,
  TrackedApplication,
} from "@/types";
import { selectDueWithin7Days } from "./reminders";
import { TrackerCalendar } from "./TrackerCalendar";

const STATUS_OPTIONS = toOptions(TRACKER_STATUS_LABELS);
const EVENT_TYPE_OPTIONS = toOptions(EVENT_TYPE_LABELS);

const STATUS_TONE: Record<TrackerStatus, "neutral" | "blue" | "amber" | "green" | "red"> = {
  preparing: "neutral",
  submitted: "blue",
  under_review: "amber",
  interview: "blue",
  accepted: "green",
  rejected: "red",
  waitlisted: "amber",
  withdrawn: "neutral",
};

function formatDate(iso: string | null): string {
  if (!iso) return "No deadline";
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatDueBadge(days: number): string {
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  return `In ${days} days`;
}

export function TrackerView() {
  const [applications, setApplications] = useState<TrackedApplication[]>([]);
  const [events, setEvents] = useState<ApplicationEvent[]>([]);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [packages, setPackages] = useState<ApplicationPackage[]>([]);

  const [statusFilter, setStatusFilter] = useState<TrackerStatus | "all">("all");
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Add application form
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newOppId, setNewOppId] = useState("");
  const [newPkgId, setNewPkgId] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newOrg, setNewOrg] = useState("");
  const [newDeadline, setNewDeadline] = useState("");
  const [newNotes, setNewNotes] = useState("");
  const [creatingApp, setCreatingApp] = useState(false);

  // Selected app notes & updates
  const [notesDraft, setNotesDraft] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);
  const [notesSavedNotice, setNotesSavedNotice] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [confirmingSubmission, setConfirmingSubmission] = useState(false);

  // Add event form
  const [eventType, setEventType] = useState<EventType>(EVENT_TYPES[0]);
  const [eventAtLocal, setEventAtLocal] = useState("");
  const [eventNote, setEventNote] = useState("");
  const [addingEvent, setAddingEvent] = useState(false);
  const [deletingEventId, setDeletingEventId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [apps, evts, opps, pkgs] = await Promise.all([
        listApplications(),
        listEvents(),
        listOpportunities({ includeExpired: true }),
        listPackages(),
      ]);
      setApplications(apps);
      setEvents(evts);
      setOpportunities(opps);
      setPackages(pkgs);
      setSelectedAppId((prev) => {
        if (prev && apps.some((a) => a.id === prev)) return prev;
        return apps[0]?.id ?? null;
      });
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to load tracker data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filteredApplications = useMemo(() => {
    if (statusFilter === "all") return applications;
    return applications.filter((app) => app.status === statusFilter);
  }, [applications, statusFilter]);

  const selectedApp = useMemo(
    () => applications.find((a) => a.id === selectedAppId) ?? null,
    [applications, selectedAppId],
  );

  useEffect(() => {
    setNotesDraft(selectedApp?.notes ?? "");
    setNotesSavedNotice(false);
    setStatusNotice(null);
  }, [selectedApp?.id, selectedApp?.notes]);

  const selectedAppEvents = useMemo(
    () => (selectedApp ? events.filter((e) => e.application_id === selectedApp.id) : []),
    [events, selectedApp],
  );

  const reminders = useMemo(
    () => selectDueWithin7Days(applications, events),
    [applications, events],
  );

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: applications.length };
    for (const s of TRACKER_STATUSES) counts[s] = 0;
    for (const app of applications) {
      counts[app.status] = (counts[app.status] ?? 0) + 1;
    }
    return counts;
  }, [applications]);

  const opportunityOptions = useMemo(
    () =>
      opportunities.map((o) => ({
        value: o.id,
        label: `${o.title} (${o.organization})`,
      })),
    [opportunities],
  );

  const packageOptions = useMemo(
    () => packages.map((p) => ({ value: p.id, label: p.name })),
    [packages],
  );

  const handleSelectOpportunityForCreate = (oppId: string) => {
    setNewOppId(oppId);
    const opp = opportunities.find((o) => o.id === oppId);
    if (opp) {
      setNewTitle(opp.title);
      setNewOrg(opp.organization);
      setNewDeadline(opp.deadline);
    }
  };

  const handleCreateApplication = async (e: FormEvent) => {
    e.preventDefault();
    setActionError(null);
    if (!newTitle.trim() || !newOrg.trim()) {
      setActionError("Title and organization are required.");
      return;
    }
    if (newDeadline) {
      const parsedDeadline = new Date(`${newDeadline}T00:00:00`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(newDeadline) || Number.isNaN(parsedDeadline.getTime())) {
        setActionError("Please enter a valid deadline date.");
        return;
      }
    }

    setCreatingApp(true);
    try {
      const created = await createApplication({
        title: newTitle.trim(),
        organization: newOrg.trim(),
        opportunity_id: newOppId || null,
        package_id: newPkgId || null,
        deadline: newDeadline || null,
        notes: newNotes.trim() || null,
      });
      setApplications((prev) => [created, ...prev]);
      setSelectedAppId(created.id);
      setStatusFilter("all");
      setNewOppId("");
      setNewPkgId("");
      setNewTitle("");
      setNewOrg("");
      setNewDeadline("");
      setNewNotes("");
      setShowCreateForm(false);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to add application.");
    } finally {
      setCreatingApp(false);
    }
  };

  const handleStatusChange = async (nextStatus: TrackerStatus) => {
    if (!selectedApp || selectedApp.status === nextStatus || updatingStatus || confirmingSubmission) return;
    setActionError(null);
    setStatusNotice(null);
    setUpdatingStatus(true);
    try {
      const updated = await updateStatus(selectedApp.id, nextStatus);
      setApplications((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
      setStatusNotice(`Status updated to ${TRACKER_STATUS_LABELS[updated.status]}.`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to update status.");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleConfirmSubmission = async () => {
    if (!selectedApp || confirmingSubmission || updatingStatus) return;
    setActionError(null);
    setStatusNotice(null);
    setConfirmingSubmission(true);
    try {
      const updated = await confirmSubmission(selectedApp.id);
      setApplications((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
      setStatusNotice("Submission confirmed.");
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to confirm submission.");
    } finally {
      setConfirmingSubmission(false);
    }
  };

  const handleSaveNotes = async () => {
    if (!selectedApp) return;
    setActionError(null);
    setNotesSavedNotice(false);
    setSavingNotes(true);
    try {
      const updated = await updateNotes(selectedApp.id, notesDraft);
      setApplications((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
      setNotesSavedNotice(true);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to save notes.");
    } finally {
      setSavingNotes(false);
    }
  };

  const handleAddEvent = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedApp) return;
    setActionError(null);
    if (!eventAtLocal) {
      setActionError("Please choose a date and time for the event.");
      return;
    }

    const parsedDate = new Date(eventAtLocal);
    if (Number.isNaN(parsedDate.getTime())) {
      setActionError("Invalid event date and time.");
      return;
    }

    setAddingEvent(true);
    try {
      const created = await addEvent({
        application_id: selectedApp.id,
        type: eventType,
        event_at: parsedDate.toISOString(),
        note: eventNote.trim() || null,
      });
      setEvents((prev) =>
        [...prev, created].sort((a, b) => a.event_at.localeCompare(b.event_at)),
      );
      setEventAtLocal("");
      setEventNote("");
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to add event.");
    } finally {
      setAddingEvent(false);
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    setActionError(null);
    setDeletingEventId(eventId);
    try {
      await deleteEvent(eventId);
      setEvents((prev) => prev.filter((e) => e.id !== eventId));
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to delete event.");
    } finally {
      setDeletingEventId(null);
    }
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
          <h1 className="font-semibold">Unable to load Application Tracker</h1>
        </div>
        <p className="text-sm text-red-700">{loadError}</p>
        <Button type="button" variant="secondary" onClick={loadData}>
          Retry
        </Button>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Application Tracker</h1>
          <p className="mt-1 text-sm text-slate-600">
            Track statuses, confirm submissions, manage interviews and follow-ups, and stay ahead of deadlines.
          </p>
        </div>
        <Button type="button" onClick={() => setShowCreateForm((v) => !v)}>
          <Plus size={16} /> Track application
        </Button>
      </div>

      {/* Add Application Form */}
      {showCreateForm && (
        <Card className="border-indigo-200 bg-indigo-50/30">
          <form onSubmit={handleCreateApplication} className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">Add Tracked Application</h2>
              <Button type="button" variant="ghost" onClick={() => setShowCreateForm(false)}>
                Cancel
              </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Select
                label="From opportunity (optional)"
                placeholder="Custom application..."
                options={opportunityOptions}
                value={newOppId}
                onChange={(e) => handleSelectOpportunityForCreate(e.target.value)}
              />
              <Select
                label="Linked package (optional)"
                placeholder="No linked package"
                options={packageOptions}
                value={newPkgId}
                onChange={(e) => setNewPkgId(e.target.value)}
              />
              <Input
                label="Application title"
                placeholder="e.g. Global Excellence Master's Scholarship"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                required
              />
              <Input
                label="Organization"
                placeholder="e.g. Orion Foundation"
                value={newOrg}
                onChange={(e) => setNewOrg(e.target.value)}
                required
              />
              <Input
                label="Deadline"
                type="date"
                value={newDeadline}
                onChange={(e) => setNewDeadline(e.target.value)}
              />
              <Input
                label="Notes (optional)"
                placeholder="Initial checklist or portal link note..."
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
              />
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={creatingApp}>
                {creatingApp ? (
                  <Spinner className="h-4 w-4 border-white/40 border-t-white" />
                ) : (
                  <Plus size={15} />
                )}
                Save application
              </Button>
            </div>
          </form>
        </Card>
      )}

      {actionError && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <AlertCircle size={16} />
          <span>{actionError}</span>
        </div>
      )}

      {/* In-app Reminders: Due Within 7 Days */}
      <Card className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Bell size={18} className="text-amber-600" />
            <h2 className="text-base font-semibold text-slate-900">
              Reminders — Due Within 7 Days ({reminders.length})
            </h2>
          </div>
          <span className="text-xs text-slate-500">In-app reminders only</span>
        </div>

        {reminders.length === 0 ? (
          <p className="text-sm text-slate-500">
            No open deadlines or scheduled events within the next 7 days.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {reminders.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.applicationId) {
                    setStatusFilter("all");
                    setSelectedAppId(item.applicationId);
                  }
                }}
                className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-left transition hover:border-indigo-300 hover:bg-indigo-50/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={item.daysRemaining <= 2 ? "red" : "amber"}>
                    {formatDueBadge(item.daysRemaining)}
                  </Badge>
                  <span className="text-xs text-slate-500">{formatDate(item.dueAt)}</span>
                </div>
                <p className="mt-1.5 truncate text-sm font-semibold text-slate-900">{item.title}</p>
                <p className="truncate text-xs text-slate-500">{item.subtitle}</p>
              </button>
            ))}
          </div>
        )}
      </Card>

      {/* Status Filter Bar */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setStatusFilter("all")}
          className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
            statusFilter === "all"
              ? "border-indigo-600 bg-indigo-600 text-white"
              : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          All ({statusCounts.all})
        </button>
        {TRACKER_STATUSES.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setStatusFilter(status)}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
              statusFilter === status
                ? "border-indigo-600 bg-indigo-600 text-white"
                : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {TRACKER_STATUS_LABELS[status]} ({statusCounts[status] ?? 0})
          </button>
        ))}
      </div>

      {/* Applications List + Selected Application Detail */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Applications List */}
        <div className="space-y-2.5 lg:col-span-5">
          {filteredApplications.length === 0 ? (
            <EmptyState
              title={applications.length === 0 ? "No tracked applications yet" : "No applications match this filter"}
              description={
                applications.length === 0
                  ? "Click 'Track application' to start tracking your scholarships and internships."
                  : "Try selecting a different status filter or view all applications."
              }
              action={
                applications.length === 0 ? (
                  <Button type="button" onClick={() => setShowCreateForm(true)}>
                    <Plus size={15} /> Track application
                  </Button>
                ) : (
                  <Button type="button" variant="secondary" onClick={() => setStatusFilter("all")}>
                    Show all applications
                  </Button>
                )
              }
            />
          ) : (
            filteredApplications.map((app) => {
              const active = app.id === selectedAppId;
              const appEventCount = events.filter((e) => e.application_id === app.id).length;
              return (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => setSelectedAppId(app.id)}
                  className={`w-full rounded-xl border p-4 text-left transition ${
                    active
                      ? "border-indigo-500 bg-indigo-50/50 ring-1 ring-indigo-500"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge tone={STATUS_TONE[app.status]}>
                      {TRACKER_STATUS_LABELS[app.status]}
                    </Badge>
                    <span className="text-xs text-slate-500">
                      {app.deadline ? `Due ${formatDate(app.deadline)}` : "No deadline"}
                    </span>
                  </div>
                  <p className="mt-2 font-semibold text-slate-900">{app.title}</p>
                  <p className="text-xs text-slate-600">{app.organization}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    {app.submitted_at && (
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <CheckCircle2 size={12} /> Submitted {formatDate(app.submitted_at)}
                      </span>
                    )}
                    {appEventCount > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <CalendarClock size={12} /> {appEventCount} event{appEventCount > 1 ? "s" : ""}
                      </span>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Selected Application Detail */}
        <div className="lg:col-span-7">
          {selectedApp ? (
            <Card className="space-y-6">
              {/* Summary Header + Confirm Submission */}
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={STATUS_TONE[selectedApp.status]}>
                      {TRACKER_STATUS_LABELS[selectedApp.status]}
                    </Badge>
                    {selectedApp.submitted_at && (
                      <Badge tone="green">
                        Submitted {formatDate(selectedApp.submitted_at)}
                      </Badge>
                    )}
                  </div>
                  <h2 className="mt-2 text-xl font-bold text-slate-900">{selectedApp.title}</h2>
                  <p className="text-sm text-slate-600">
                    {selectedApp.organization} · Deadline: {formatDate(selectedApp.deadline)}
                  </p>
                </div>

                {!selectedApp.submitted_at && (
                  <Button
                    type="button"
                    disabled={confirmingSubmission || updatingStatus}
                    onClick={handleConfirmSubmission}
                  >
                    {confirmingSubmission ? (
                      <Spinner className="h-4 w-4 border-white/40 border-t-white" />
                    ) : (
                      <ClipboardCheck size={16} />
                    )}
                    Confirm submission
                  </Button>
                )}
              </div>

              {/* Manual Status Update */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Select
                    label="Update status"
                    options={STATUS_OPTIONS}
                    value={selectedApp.status}
                    disabled={updatingStatus || confirmingSubmission}
                    onChange={(e) => handleStatusChange(e.target.value as TrackerStatus)}
                  />
                  {updatingStatus && (
                    <p className="text-xs text-slate-500">Updating status...</p>
                  )}
                  {!updatingStatus && statusNotice && (
                    <p className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                      <CheckCircle2 size={13} /> {statusNotice}
                    </p>
                  )}
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
                  <p className="font-semibold text-slate-800">Submission status</p>
                  <p className="mt-1">
                    {selectedApp.submitted_at
                      ? `Confirmed submitted on ${formatDateTime(selectedApp.submitted_at)}.`
                      : "Not confirmed submitted yet. Click 'Confirm submission' once you submit on the official portal."}
                  </p>
                </div>
              </div>

              {/* Plain-text Notes */}
              <div className="space-y-2">
                <label className="block text-sm">
                  <span className="mb-1 block font-medium text-slate-700">Notes</span>
                  <textarea
                    rows={3}
                    value={notesDraft}
                    onChange={(e) => {
                      setNotesDraft(e.target.value);
                      setNotesSavedNotice(false);
                    }}
                    placeholder="Add plain-text notes about portal details, contacts, or next steps..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                  />
                </label>
                <div className="flex items-center justify-between">
                  {notesSavedNotice ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                      <CheckCircle2 size={14} /> Notes saved
                    </span>
                  ) : (
                    <span />
                  )}
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={savingNotes}
                    onClick={handleSaveNotes}
                  >
                    <Save size={14} /> {savingNotes ? "Saving..." : "Save notes"}
                  </Button>
                </div>
              </div>

              {/* Events CRUD */}
              <div className="space-y-3 border-t border-slate-100 pt-4">
                <h3 className="text-sm font-semibold text-slate-900">
                  Events (Interviews &amp; Follow-ups · {selectedAppEvents.length})
                </h3>

                {selectedAppEvents.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No interviews or follow-ups scheduled for this application yet.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {selectedAppEvents.map((ev) => (
                      <li
                        key={ev.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5"
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <Badge tone={ev.type === "interview" ? "green" : "blue"}>
                              {EVENT_TYPE_LABELS[ev.type]}
                            </Badge>
                            <span className="text-xs font-medium text-slate-800">
                              {formatDateTime(ev.event_at)}
                            </span>
                          </div>
                          {ev.note && <p className="text-xs text-slate-600">{ev.note}</p>}
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          className="px-2 py-1 text-xs text-red-600 hover:bg-red-50"
                          disabled={deletingEventId === ev.id}
                          onClick={() => handleDeleteEvent(ev.id)}
                        >
                          <Trash2 size={13} /> Delete
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}

                <form
                  onSubmit={handleAddEvent}
                  className="grid gap-3 rounded-lg border border-slate-200 p-3 sm:grid-cols-12"
                >
                  <div className="sm:col-span-3">
                    <Select
                      label="Type"
                      options={EVENT_TYPE_OPTIONS}
                      value={eventType}
                      onChange={(e) => setEventType(e.target.value as EventType)}
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <Input
                      label="Date & time"
                      type="datetime-local"
                      value={eventAtLocal}
                      onChange={(e) => setEventAtLocal(e.target.value)}
                      required
                    />
                  </div>
                  <div className="sm:col-span-5">
                    <Input
                      label="Note"
                      placeholder="e.g. Technical screen on Zoom"
                      value={eventNote}
                      onChange={(e) => setEventNote(e.target.value)}
                    />
                  </div>
                  <div className="flex justify-end sm:col-span-12">
                    <Button type="submit" variant="secondary" disabled={addingEvent}>
                      <Plus size={14} /> {addingEvent ? "Adding..." : "Add event"}
                    </Button>
                  </div>
                </form>
              </div>

              {/* Status History Log */}
              <div className="space-y-2.5 border-t border-slate-100 pt-4">
                <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                  <Clock size={15} className="text-slate-500" />
                  <span>Status History</span>
                </div>
                {!Array.isArray(selectedApp.status_history) || selectedApp.status_history.length === 0 ? (
                  <p className="text-xs text-slate-500">No status history recorded.</p>
                ) : (
                  <ol className="space-y-1.5">
                    {[...selectedApp.status_history].reverse().map((entry, idx) => (
                      <li
                        key={`${entry.status}-${entry.changed_at}-${idx}`}
                        className="flex items-center justify-between rounded-md bg-slate-50 px-3 py-1.5 text-xs"
                      >
                        <Badge tone={STATUS_TONE[entry.status]}>
                          {TRACKER_STATUS_LABELS[entry.status]}
                        </Badge>
                        <span className="text-slate-500">{formatDateTime(entry.changed_at)}</span>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </Card>
          ) : (
            <Card>
              <EmptyState
                title="Select an application"
                description="Choose an application from the list to view its status history, notes, and scheduled events."
              />
            </Card>
          )}
        </div>
      </div>

      {/* Month Calendar + Date-Sorted List */}
      <TrackerCalendar
        applications={applications}
        events={events}
        onSelectApplication={(appId) => {
          setStatusFilter("all");
          setSelectedAppId(appId);
        }}
      />
    </div>
  );
}
