// OWNER: P4. Seed tracked applications (6 across different statuses) and events (including items due within 7 days).
import type { ApplicationEvent, TrackedApplication } from "@/types";
import { DEMO_USER } from "./demo-user";

const appId = (n: number) => `40000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const evtId = (n: number) => `50000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const pkgId = (n: number) => `20000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const oppId = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

function offsetLocalDate(daysFromToday: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function offsetDateTimeISO(daysFromToday: number, hour = 10, minute = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export function createSeedApplications(): TrackedApplication[] {
  return [
    {
      id: appId(1),
      user_id: DEMO_USER.id,
      opportunity_id: oppId(8),
      package_id: pkgId(1),
      title: "Gates Cambridge Scholarship",
      organization: "Gates Cambridge Trust (University of Cambridge)",
      status: "preparing",
      status_history: [{ status: "preparing", changed_at: "2026-12-03T09:00:00.000Z" }],
      deadline: offsetLocalDate(3), // Due within 7 days
      notes: "Package documents complete. Final proofread of motivation letter before portal submission.",
      submitted_at: null,
      created_at: "2026-12-03T09:00:00.000Z",
      updated_at: "2026-12-14T10:00:00.000Z",
    },
    {
      id: appId(2),
      user_id: DEMO_USER.id,
      opportunity_id: oppId(20),
      package_id: pkgId(2),
      title: "Google Student Internships",
      organization: "Google LLC",
      status: "submitted",
      status_history: [
        { status: "preparing", changed_at: "2026-12-01T10:00:00.000Z" },
        { status: "submitted", changed_at: "2026-12-10T16:20:00.000Z" },
      ],
      deadline: offsetLocalDate(14),
      notes: "Submitted online application with updated Software Engineering CV.",
      submitted_at: "2026-12-10T16:20:00.000Z",
      created_at: "2026-12-01T10:00:00.000Z",
      updated_at: "2026-12-10T16:20:00.000Z",
    },
    {
      id: appId(3),
      user_id: DEMO_USER.id,
      opportunity_id: oppId(18),
      package_id: pkgId(3),
      title: "CERN Summer Student Programme 2027 (Member and Non-Member State)",
      organization: "CERN (European Organization for Nuclear Research)",
      status: "under_review",
      status_history: [
        { status: "preparing", changed_at: "2026-11-28T08:30:00.000Z" },
        { status: "submitted", changed_at: "2026-12-04T12:00:00.000Z" },
        { status: "under_review", changed_at: "2026-12-11T09:45:00.000Z" },
      ],
      deadline: offsetLocalDate(5), // Due within 7 days
      notes: "Application is under review. Waiting for the selection outcome.",
      submitted_at: "2026-12-04T12:00:00.000Z",
      created_at: "2026-11-28T08:30:00.000Z",
      updated_at: "2026-12-11T09:45:00.000Z",
    },
    {
      id: appId(4),
      user_id: DEMO_USER.id,
      opportunity_id: oppId(2),
      package_id: null,
      title: "Fulbright Egyptian Student Program – Master's Degree",
      organization: "The Binational Fulbright Commission in Egypt (U.S. Department of State and Government of Egypt)",
      status: "interview",
      status_history: [
        { status: "preparing", changed_at: "2026-11-20T11:00:00.000Z" },
        { status: "submitted", changed_at: "2026-11-27T14:15:00.000Z" },
        { status: "under_review", changed_at: "2026-12-05T10:30:00.000Z" },
        { status: "interview", changed_at: "2026-12-13T15:00:00.000Z" },
      ],
      deadline: offsetLocalDate(22),
      notes: "Prepare for the selection interview: study plan, motivation and examples of past projects.",
      submitted_at: "2026-11-27T14:15:00.000Z",
      created_at: "2026-11-20T11:00:00.000Z",
      updated_at: "2026-12-13T15:00:00.000Z",
    },
    {
      id: appId(5),
      user_id: DEMO_USER.id,
      opportunity_id: oppId(4),
      package_id: pkgId(4),
      title: "Stipendium Hungaricum",
      organization: "Tempus Public Foundation (Government of Hungary)",
      status: "waitlisted",
      status_history: [
        { status: "preparing", changed_at: "2026-11-10T09:00:00.000Z" },
        { status: "submitted", changed_at: "2026-11-18T17:00:00.000Z" },
        { status: "under_review", changed_at: "2026-11-25T13:00:00.000Z" },
        { status: "waitlisted", changed_at: "2026-12-12T11:00:00.000Z" },
      ],
      deadline: offsetLocalDate(28),
      notes: "Placed on shortlist; send updated fall transcript if requested.",
      submitted_at: "2026-11-18T17:00:00.000Z",
      created_at: "2026-11-10T09:00:00.000Z",
      updated_at: "2026-12-12T11:00:00.000Z",
    },
    {
      id: appId(6),
      user_id: DEMO_USER.id,
      opportunity_id: oppId(11),
      package_id: null,
      title: "Excellence Scholarship & Opportunity Programme (ESOP)",
      organization: "ETH Zurich",
      status: "accepted",
      status_history: [
        { status: "preparing", changed_at: "2026-10-15T10:00:00.000Z" },
        { status: "submitted", changed_at: "2026-10-28T14:00:00.000Z" },
        { status: "under_review", changed_at: "2026-11-12T09:30:00.000Z" },
        { status: "interview", changed_at: "2026-11-26T13:00:00.000Z" },
        { status: "accepted", changed_at: "2026-12-15T10:00:00.000Z" },
      ],
      deadline: offsetLocalDate(35),
      notes: "Offer letter received! Review stipend terms before acceptance deadline.",
      submitted_at: "2026-10-28T14:00:00.000Z",
      created_at: "2026-10-15T10:00:00.000Z",
      updated_at: "2026-12-15T10:00:00.000Z",
    },
  ];
}

export function createSeedEvents(): ApplicationEvent[] {
  return [
    {
      id: evtId(1),
      application_id: appId(4),
      user_id: DEMO_USER.id,
      type: "interview",
      event_at: offsetDateTimeISO(2, 14, 0), // Due in 2 days
      note: "Selection interview for the Fulbright Egyptian Student Program.",
      created_at: "2026-12-13T15:05:00.000Z",
    },
    {
      id: evtId(2),
      application_id: appId(3),
      user_id: DEMO_USER.id,
      type: "follow_up",
      event_at: offsetDateTimeISO(4, 11, 0), // Due in 4 days
      note: "Follow up with the CERN Summer Student Programme team on the selection timeline.",
      created_at: "2026-12-12T09:00:00.000Z",
    },
    {
      id: evtId(3),
      application_id: appId(1),
      user_id: DEMO_USER.id,
      type: "follow_up",
      event_at: offsetDateTimeISO(6, 16, 30), // Due in 6 days
      note: "Verify Dr. Mansour received the referee email link.",
      created_at: "2026-12-14T10:15:00.000Z",
    },
    {
      id: evtId(4),
      application_id: appId(2),
      user_id: DEMO_USER.id,
      type: "interview",
      event_at: offsetDateTimeISO(12, 15, 0),
      note: "Initial screening call with the Google recruiter.",
      created_at: "2026-12-11T12:00:00.000Z",
    },
  ];
}

export const SEED_APPLICATIONS: TrackedApplication[] = createSeedApplications();
export const SEED_EVENTS: ApplicationEvent[] = createSeedEvents();
