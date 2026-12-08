import type { EventType, TrackerStatus } from "@/lib/enums";
import type { ISODate, ISODateTime, UUID } from "./db";

export interface StatusHistoryEntry {
  status: TrackerStatus;
  changed_at: ISODateTime;
}

export interface TrackedApplication {
  id: UUID;
  user_id: UUID;
  opportunity_id: UUID | null;
  package_id: UUID | null;
  title: string;
  organization: string;
  status: TrackerStatus;
  status_history: StatusHistoryEntry[];
  deadline: ISODate | null;
  notes: string | null;
  submitted_at: ISODateTime | null; // set only by manual "confirm submission"
  created_at: ISODateTime;
  updated_at: ISODateTime;
}

export interface ApplicationEvent {
  id: UUID;
  application_id: UUID;
  user_id: UUID;
  type: EventType;
  event_at: ISODateTime;
  note: string | null;
  created_at: ISODateTime;
}

export interface NewApplicationInput {
  title: string;
  organization: string;
  opportunity_id?: UUID | null;
  package_id?: UUID | null;
  deadline?: ISODate | null;
  notes?: string | null;
}
export interface NewEventInput {
  application_id: UUID;
  type: EventType;
  event_at: ISODateTime;
  note?: string | null;
}
