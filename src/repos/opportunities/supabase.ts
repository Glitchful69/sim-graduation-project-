// OWNER: P1. Live opportunities repo (table `opportunities`, public read).
import { getSupabase } from "@/lib/supabase/client";
import { todayISO } from "@/lib/utils";
import type { Opportunity } from "@/types";
import type { OpportunitiesRepo } from "./index";

export const listOpportunities: OpportunitiesRepo["listOpportunities"] = async (opts) => {
  let q = getSupabase().from("opportunities").select("*").order("deadline", { ascending: true });
  if (!opts?.includeExpired) q = q.gte("deadline", todayISO());
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as Opportunity[];
};

export const getOpportunity: OpportunitiesRepo["getOpportunity"] = async (id) => {
  const { data, error } = await getSupabase().from("opportunities").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return (data as Opportunity | null) ?? null;
};
