// OWNER: P4. STUB from Person 1: replace each function with a real implementation.
// Must return exactly the shapes declared in ./index.ts.
import { notImplemented } from "@/lib/utils";
import type { TrackerRepo } from "./index";

export const listApplications: TrackerRepo["listApplications"] = () => notImplemented("tracker.listApplications (mock)");
export const createApplication: TrackerRepo["createApplication"] = () => notImplemented("tracker.createApplication (mock)");
export const updateStatus: TrackerRepo["updateStatus"] = () => notImplemented("tracker.updateStatus (mock)");
export const confirmSubmission: TrackerRepo["confirmSubmission"] = () => notImplemented("tracker.confirmSubmission (mock)");
export const updateNotes: TrackerRepo["updateNotes"] = () => notImplemented("tracker.updateNotes (mock)");
export const listEvents: TrackerRepo["listEvents"] = () => notImplemented("tracker.listEvents (mock)");
export const addEvent: TrackerRepo["addEvent"] = () => notImplemented("tracker.addEvent (mock)");
export const deleteEvent: TrackerRepo["deleteEvent"] = () => notImplemented("tracker.deleteEvent (mock)");
