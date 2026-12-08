// OWNER: P4. The interface below is the contract; do not change signatures without telling the team.
// Components import ONLY from "@/repos/tracker". The mode switch lives here.
import type * as T from "@/types";
import type { TrackerStatus } from "@/lib/enums";
import { isLive } from "@/lib/data-mode";
import * as mock from "./mock";
import * as live from "./supabase";

export interface TrackerRepo {
  listApplications(): Promise<T.TrackedApplication[]>;
  createApplication(input: T.NewApplicationInput): Promise<T.TrackedApplication>;
  updateStatus(id: string, status: TrackerStatus): Promise<T.TrackedApplication>;
  confirmSubmission(id: string): Promise<T.TrackedApplication>;  // sets submitted_at + status=submitted
  updateNotes(id: string, notes: string): Promise<T.TrackedApplication>;
  listEvents(applicationId?: string): Promise<T.ApplicationEvent[]>;
  addEvent(input: T.NewEventInput): Promise<T.ApplicationEvent>;
  deleteEvent(id: string): Promise<void>;
}

const impl: TrackerRepo = isLive ? live : mock;

export const listApplications: TrackerRepo["listApplications"] = (...args) => impl.listApplications(...args);
export const createApplication: TrackerRepo["createApplication"] = (...args) => impl.createApplication(...args);
export const updateStatus: TrackerRepo["updateStatus"] = (...args) => impl.updateStatus(...args);
export const confirmSubmission: TrackerRepo["confirmSubmission"] = (...args) => impl.confirmSubmission(...args);
export const updateNotes: TrackerRepo["updateNotes"] = (...args) => impl.updateNotes(...args);
export const listEvents: TrackerRepo["listEvents"] = (...args) => impl.listEvents(...args);
export const addEvent: TrackerRepo["addEvent"] = (...args) => impl.addEvent(...args);
export const deleteEvent: TrackerRepo["deleteEvent"] = (...args) => impl.deleteEvent(...args);
