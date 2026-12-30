// OWNER: P1. Mock opportunities repo (static seed data).
import { OPPORTUNITIES } from "@/seed/opportunities";
import type { OpportunitiesRepo } from "./index";

export const listOpportunities: OpportunitiesRepo["listOpportunities"] = async () =>
  OPPORTUNITIES.slice().sort((a, b) => a.deadline.localeCompare(b.deadline));

export const getOpportunity: OpportunitiesRepo["getOpportunity"] = async (id) =>
  OPPORTUNITIES.find((o) => o.id === id) ?? null;
