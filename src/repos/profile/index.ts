// OWNER: P2. The interface below is the contract; do not change signatures without telling the team.
// Components import ONLY from "@/repos/profile". The mode switch lives here.
import type * as T from "@/types";
import { isLive } from "@/lib/data-mode";
import * as mock from "./mock";
import * as live from "./supabase";

export interface ProfileRepo {
  getProfile(): Promise<T.Profile | null>;
  upsertProfile(patch: T.ProfileInput): Promise<T.Profile>;
}

const impl: ProfileRepo = isLive ? live : mock;

export const getProfile: ProfileRepo["getProfile"] = (...args) => impl.getProfile(...args);
export const upsertProfile: ProfileRepo["upsertProfile"] = (...args) => impl.upsertProfile(...args);
