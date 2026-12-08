// OWNER: P3. The interface below is the contract; do not change signatures without telling the team.
// Components import ONLY from "@/repos/saved". The mode switch lives here.
import type * as T from "@/types";
import { isLive } from "@/lib/data-mode";
import * as mock from "./mock";
import * as live from "./supabase";

export interface SavedRepo {
  listSaved(): Promise<T.SavedOpportunity[]>;
  toggleSaved(opportunityId: string): Promise<boolean>;  // new saved state
}

const impl: SavedRepo = isLive ? live : mock;

export const listSaved: SavedRepo["listSaved"] = (...args) => impl.listSaved(...args);
export const toggleSaved: SavedRepo["toggleSaved"] = (...args) => impl.toggleSaved(...args);
