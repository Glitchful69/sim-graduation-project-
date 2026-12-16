// OWNER: P2. Live profile repository backed by Supabase `profiles` table.
import { requireUserId } from "@/lib/session";
import { getSupabase } from "@/lib/supabase/client";
import { nowISO } from "@/lib/utils";
import type { Profile, ProfileInput } from "@/types";
import type { ProfileRepo } from "./index";

function normalizeProfile(row: Record<string, unknown>): Profile {
  return {
    id: String(row.id),
    full_name: (row.full_name as string | null) ?? null,
    email: (row.email as string | null) ?? null,
    nationality: (row.nationality as string | null) ?? null,
    current_level: (row.current_level as Profile["current_level"]) ?? null,
    target_level: (row.target_level as Profile["target_level"]) ?? null,
    intended_field: (row.intended_field as Profile["intended_field"]) ?? null,
    grade_avg: row.grade_avg !== null && row.grade_avg !== undefined ? Number(row.grade_avg) : null,
    grade_scale: row.grade_scale !== null && row.grade_scale !== undefined ? Number(row.grade_scale) : null,
    languages: Array.isArray(row.languages) ? (row.languages as Profile["languages"]) : [],
    skills: Array.isArray(row.skills) ? (row.skills as string[]) : [],
    experiences: Array.isArray(row.experiences) ? (row.experiences as Profile["experiences"]) : [],
    career_objective: (row.career_objective as string | null) ?? null,
    preferred_countries: Array.isArray(row.preferred_countries) ? (row.preferred_countries as string[]) : [],
    created_at: String(row.created_at ?? nowISO()),
    updated_at: String(row.updated_at ?? nowISO()),
  };
}

export const getProfile: ProfileRepo["getProfile"] = async () => {
  const userId = await requireUserId();
  const { data, error } = await getSupabase()
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;
  return normalizeProfile(data as Record<string, unknown>);
};

export const upsertProfile: ProfileRepo["upsertProfile"] = async (patch: ProfileInput) => {
  const userId = await requireUserId();
  const payload = {
    id: userId,
    ...patch,
    updated_at: nowISO(),
  };

  const { data, error } = await getSupabase()
    .from("profiles")
    .upsert(payload, { onConflict: "id" })
    .select("*")
    .single();

  if (error) throw error;
  return normalizeProfile(data as Record<string, unknown>);
};
