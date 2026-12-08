// OWNER: P4. STUB from Person 1: replace each function with a real implementation.
// Must return exactly the shapes declared in ./index.ts.
import { notImplemented } from "@/lib/utils";
import type { TrackerRepo } from "./index";

export const listApplications: TrackerRepo["listApplications"] = () => notImplemented("tracker.listApplications (supabase)");
export const createApplication: TrackerRepo["createApplication"] = () => notImplemented("tracker.createApplication (supabase)");
export const updateStatus: TrackerRepo["updateStatus"] = () => notImplemented("tracker.updateStatus (supabase)");
export const confirmSubmission: TrackerRepo["confirmSubmission"] = () => notImplemented("tracker.confirmSubmission (supabase)");
export const updateNotes: TrackerRepo["updateNotes"] = () => notImplemented("tracker.updateNotes (supabase)");
export const listEvents: TrackerRepo["listEvents"] = () => notImplemented("tracker.listEvents (supabase)");
export const addEvent: TrackerRepo["addEvent"] = () => notImplemented("tracker.addEvent (supabase)");
export const deleteEvent: TrackerRepo["deleteEvent"] = () => notImplemented("tracker.deleteEvent (supabase)");
