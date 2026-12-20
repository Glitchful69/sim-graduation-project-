// OWNER: P4. Mock tracker repository backed by mock-store and seed/tracker.ts.
import { createMockStore } from "@/lib/mock-store";
import { requireUserId } from "@/lib/session";
import { newId, nowISO } from "@/lib/utils";
import { createSeedApplications, createSeedEvents } from "@/seed/tracker";
import type { ApplicationEvent, TrackedApplication } from "@/types";
import type { TrackerRepo } from "./index";

const appsStore = createMockStore<TrackedApplication[]>("tracked_applications", () =>
  createSeedApplications(),
);
const eventsStore = createMockStore<ApplicationEvent[]>("application_events", () =>
  createSeedEvents(),
);

function sortApplications(apps: TrackedApplication[]): TrackedApplication[] {
  return [...apps].sort((a, b) => {
    if (a.deadline && b.deadline) {
      const cmp = a.deadline.localeCompare(b.deadline);
      if (cmp !== 0) return cmp;
    } else if (a.deadline) {
      return -1;
    } else if (b.deadline) {
      return 1;
    }
    return b.created_at.localeCompare(a.created_at);
  });
}

export const listApplications: TrackerRepo["listApplications"] = async () => {
  const userId = await requireUserId();
  return sortApplications(appsStore.get().filter((app) => app.user_id === userId));
};

export const createApplication: TrackerRepo["createApplication"] = async (input) => {
  const userId = await requireUserId();
  const title = input.title.trim();
  const organization = input.organization.trim();
  if (!title || !organization) {
    throw new Error("Application title and organization are required.");
  }

  const now = nowISO();
  const app: TrackedApplication = {
    id: newId(),
    user_id: userId,
    opportunity_id: input.opportunity_id ?? null,
    package_id: input.package_id ?? null,
    title,
    organization,
    status: "preparing",
    status_history: [{ status: "preparing", changed_at: now }],
    deadline: input.deadline || null,
    notes: input.notes?.trim() ? input.notes : null,
    submitted_at: null,
    created_at: now,
    updated_at: now,
  };

  appsStore.update((items) => [app, ...items]);
  return structuredClone(app);
};

export const updateStatus: TrackerRepo["updateStatus"] = async (id, status) => {
  const userId = await requireUserId();
  const now = nowISO();
  let updated: TrackedApplication | null = null;

  appsStore.update((items) =>
    items.map((app) => {
      if (app.id !== id || app.user_id !== userId) return app;
      const history = Array.isArray(app.status_history) ? [...app.status_history] : [];
      if (app.status !== status) {
        history.push({ status, changed_at: now });
      }
      updated = {
        ...app,
        status,
        status_history: history,
        updated_at: now,
      };
      return updated;
    }),
  );

  if (!updated) throw new Error("Tracked application not found.");
  return structuredClone(updated);
};

export const confirmSubmission: TrackerRepo["confirmSubmission"] = async (id) => {
  const userId = await requireUserId();
  const now = nowISO();
  let updated: TrackedApplication | null = null;

  appsStore.update((items) =>
    items.map((app) => {
      if (app.id !== id || app.user_id !== userId) return app;
      const history = Array.isArray(app.status_history) ? [...app.status_history] : [];
      if (app.status !== "submitted") {
        history.push({ status: "submitted", changed_at: now });
      }
      updated = {
        ...app,
        status: "submitted",
        status_history: history,
        submitted_at: app.submitted_at ?? now,
        updated_at: now,
      };
      return updated;
    }),
  );

  if (!updated) throw new Error("Tracked application not found.");
  return structuredClone(updated);
};

export const updateNotes: TrackerRepo["updateNotes"] = async (id, notes) => {
  const userId = await requireUserId();
  const now = nowISO();
  let updated: TrackedApplication | null = null;

  appsStore.update((items) =>
    items.map((app) => {
      if (app.id !== id || app.user_id !== userId) return app;
      updated = {
        ...app,
        notes: notes.trim() === "" ? null : notes,
        updated_at: now,
      };
      return updated;
    }),
  );

  if (!updated) throw new Error("Tracked application not found.");
  return structuredClone(updated);
};

export const listEvents: TrackerRepo["listEvents"] = async (applicationId) => {
  const userId = await requireUserId();
  return eventsStore
    .get()
    .filter((ev) => {
      if (ev.user_id !== userId) return false;
      if (applicationId && ev.application_id !== applicationId) return false;
      return true;
    })
    .sort((a, b) => a.event_at.localeCompare(b.event_at));
};

export const addEvent: TrackerRepo["addEvent"] = async (input) => {
  const userId = await requireUserId();
  const parentExists = appsStore
    .get()
    .some((app) => app.id === input.application_id && app.user_id === userId);
  if (!parentExists) {
    throw new Error("Parent tracked application not found.");
  }

  const ev: ApplicationEvent = {
    id: newId(),
    application_id: input.application_id,
    user_id: userId,
    type: input.type,
    event_at: input.event_at,
    note: input.note?.trim() ? input.note.trim() : null,
    created_at: nowISO(),
  };

  eventsStore.update((items) => [...items, ev]);
  return structuredClone(ev);
};

export const deleteEvent: TrackerRepo["deleteEvent"] = async (id) => {
  const userId = await requireUserId();
  eventsStore.update((items) =>
    items.filter((ev) => !(ev.id === id && ev.user_id === userId)),
  );
};
