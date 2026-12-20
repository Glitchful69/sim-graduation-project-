// OWNER: P4. Live tracker repository backed by Supabase `tracked_applications` & `application_events`.
import type { EventType, TrackerStatus } from "@/lib/enums";
import { requireUserId } from "@/lib/session";
import { getSupabase } from "@/lib/supabase/client";
import { nowISO } from "@/lib/utils";
import type { ApplicationEvent, StatusHistoryEntry, TrackedApplication } from "@/types";
import type { TrackerRepo } from "./index";

function normalizeApplication(row: Record<string, unknown>): TrackedApplication {
  return {
    id: String(row.id),
    user_id: String(row.user_id),
    opportunity_id: (row.opportunity_id as string | null) ?? null,
    package_id: (row.package_id as string | null) ?? null,
    title: String(row.title ?? ""),
    organization: String(row.organization ?? ""),
    status: row.status as TrackerStatus,
    status_history: Array.isArray(row.status_history)
      ? (row.status_history as StatusHistoryEntry[])
      : [],
    deadline: (row.deadline as string | null) ?? null,
    notes: (row.notes as string | null) ?? null,
    submitted_at: (row.submitted_at as string | null) ?? null,
    created_at: String(row.created_at ?? nowISO()),
    updated_at: String(row.updated_at ?? nowISO()),
  };
}

function normalizeEvent(row: Record<string, unknown>): ApplicationEvent {
  return {
    id: String(row.id),
    application_id: String(row.application_id),
    user_id: String(row.user_id),
    type: row.type as EventType,
    event_at: String(row.event_at),
    note: (row.note as string | null) ?? null,
    created_at: String(row.created_at ?? nowISO()),
  };
}

export const listApplications: TrackerRepo["listApplications"] = async () => {
  const userId = await requireUserId();
  const { data, error } = await getSupabase()
    .from("tracked_applications")
    .select("*")
    .eq("user_id", userId)
    .order("deadline", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []).map((row) => normalizeApplication(row as Record<string, unknown>));
};

export const createApplication: TrackerRepo["createApplication"] = async (input) => {
  const userId = await requireUserId();
  const title = input.title.trim();
  const organization = input.organization.trim();
  if (!title || !organization) {
    throw new Error("Application title and organization are required.");
  }

  const { data, error } = await getSupabase()
    .from("tracked_applications")
    .insert({
      user_id: userId,
      opportunity_id: input.opportunity_id ?? null,
      package_id: input.package_id ?? null,
      title,
      organization,
      status: "preparing",
      deadline: input.deadline || null,
      notes: input.notes?.trim() ? input.notes : null,
    })
    .select("*")
    .single();

  if (error) throw error;
  return normalizeApplication(data as Record<string, unknown>);
};

export const updateStatus: TrackerRepo["updateStatus"] = async (id, status) => {
  const userId = await requireUserId();
  // DB trigger `trg_status_history` appends to `status_history` and updates `updated_at`.
  const { data, error } = await getSupabase()
    .from("tracked_applications")
    .update({ status })
    .eq("id", id)
    .eq("user_id", userId)
    .select("*")
    .single();

  if (error) throw error;
  return normalizeApplication(data as Record<string, unknown>);
};

export const confirmSubmission: TrackerRepo["confirmSubmission"] = async (id) => {
  const userId = await requireUserId();
  const { data, error } = await getSupabase()
    .from("tracked_applications")
    .update({ status: "submitted", submitted_at: nowISO() })
    .eq("id", id)
    .eq("user_id", userId)
    .select("*")
    .single();

  if (error) throw error;
  return normalizeApplication(data as Record<string, unknown>);
};

export const updateNotes: TrackerRepo["updateNotes"] = async (id, notes) => {
  const userId = await requireUserId();
  const { data, error } = await getSupabase()
    .from("tracked_applications")
    .update({
      notes: notes.trim() === "" ? null : notes,
      updated_at: nowISO(),
    })
    .eq("id", id)
    .eq("user_id", userId)
    .select("*")
    .single();

  if (error) throw error;
  return normalizeApplication(data as Record<string, unknown>);
};

export const listEvents: TrackerRepo["listEvents"] = async (applicationId) => {
  const userId = await requireUserId();
  let query = getSupabase()
    .from("application_events")
    .select("*")
    .eq("user_id", userId);

  if (applicationId) {
    query = query.eq("application_id", applicationId);
  }

  const { data, error } = await query.order("event_at", { ascending: true });
  if (error) throw error;
  return (data ?? []).map((row) => normalizeEvent(row as Record<string, unknown>));
};

export const addEvent: TrackerRepo["addEvent"] = async (input) => {
  const userId = await requireUserId();
  const { data, error } = await getSupabase()
    .from("application_events")
    .insert({
      user_id: userId,
      application_id: input.application_id,
      type: input.type,
      event_at: input.event_at,
      note: input.note?.trim() ? input.note.trim() : null,
    })
    .select("*")
    .single();

  if (error) throw error;
  return normalizeEvent(data as Record<string, unknown>);
};

export const deleteEvent: TrackerRepo["deleteEvent"] = async (id) => {
  const userId = await requireUserId();
  const { error } = await getSupabase()
    .from("application_events")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);

  if (error) throw error;
};
