// OWNER: P3. Mock saved-opportunities repo (localStorage via mock-store). Same shapes as ./supabase.ts.
import { createMockStore } from "@/lib/mock-store";
import { requireUserId } from "@/lib/session";
import { nowISO } from "@/lib/utils";
import type { SavedOpportunity } from "@/types";
import type { SavedRepo } from "./index";

const store = createMockStore<SavedOpportunity[]>("saved_opportunities", () => []);

/** Newest first, current user only. */
export const listSaved: SavedRepo["listSaved"] = async () => {
  const userId = await requireUserId();
  return store
    .get()
    .filter((s) => s.user_id === userId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
};

export const toggleSaved: SavedRepo["toggleSaved"] = async (opportunityId) => {
  const userId = await requireUserId();
  let nowSaved = false;
  store.update((rows) => {
    const exists = rows.some((s) => s.user_id === userId && s.opportunity_id === opportunityId);
    nowSaved = !exists;
    return exists
      ? rows.filter((s) => !(s.user_id === userId && s.opportunity_id === opportunityId))
      : [...rows, { user_id: userId, opportunity_id: opportunityId, created_at: nowISO() }];
  });
  return nowSaved;
};
