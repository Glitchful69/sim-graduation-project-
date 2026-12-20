// OWNER: P3. Live saved-opportunities repo (table `saved_opportunities`, RLS: own rows only).
// Same shapes as ./mock.ts.
import { requireUserId } from "@/lib/session";
import { getSupabase } from "@/lib/supabase/client";
import type { SavedOpportunity } from "@/types";
import type { SavedRepo } from "./index";

const COLUMNS = "user_id, opportunity_id, created_at";

/** Newest first, current user only. */
export const listSaved: SavedRepo["listSaved"] = async () => {
  const userId = await requireUserId();
  const { data, error } = await getSupabase()
    .from("saved_opportunities")
    .select(COLUMNS)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as SavedOpportunity[];
};

export const toggleSaved: SavedRepo["toggleSaved"] = async (opportunityId) => {
  const userId = await requireUserId();
  const supabase = getSupabase();

  const { data: existing, error: readError } = await supabase
    .from("saved_opportunities")
    .select("opportunity_id")
    .eq("user_id", userId)
    .eq("opportunity_id", opportunityId)
    .maybeSingle();
  if (readError) throw readError;

  if (existing) {
    const { error } = await supabase
      .from("saved_opportunities")
      .delete()
      .eq("user_id", userId)
      .eq("opportunity_id", opportunityId);
    if (error) throw error;
    return false;
  }

  // Upsert so a double click (row inserted between our read and write) can't fail on the primary key.
  const { error } = await supabase
    .from("saved_opportunities")
    .upsert({ user_id: userId, opportunity_id: opportunityId }, { onConflict: "user_id,opportunity_id", ignoreDuplicates: true });
  if (error) throw error;
  return true;
};
