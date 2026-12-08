// OWNER: P1. The interface below is the contract; do not change signatures without telling the team.
// Components import ONLY from "@/repos/opportunities". The mode switch lives here.
import type * as T from "@/types";
import { isLive } from "@/lib/data-mode";
import * as mock from "./mock";
import * as live from "./supabase";

export interface OpportunitiesRepo {
  listOpportunities(opts?: { includeExpired?: boolean }): Promise<T.Opportunity[]>;  // sorted by deadline asc; expired excluded by default
  getOpportunity(id: string): Promise<T.Opportunity | null>;
}

const impl: OpportunitiesRepo = isLive ? live : mock;

export const listOpportunities: OpportunitiesRepo["listOpportunities"] = (...args) => impl.listOpportunities(...args);
export const getOpportunity: OpportunitiesRepo["getOpportunity"] = (...args) => impl.getOpportunity(...args);
