// OWNER: P2. Mock profile repository backed by mock-store and seeded from DEMO_PROFILE.
import { createMockStore } from "@/lib/mock-store";
import { getSessionUser, requireUserId } from "@/lib/session";
import { nowISO } from "@/lib/utils";
import { DEMO_PROFILE, DEMO_USER } from "@/seed/demo-user";
import type { Profile, ProfileInput } from "@/types";
import type { ProfileRepo } from "./index";

const store = createMockStore<Record<string, Profile>>("profiles", () => ({
  [DEMO_USER.id]: structuredClone(DEMO_PROFILE),
}));

function normalizeProfile(raw: Profile): Profile {
  return {
    id: raw.id,
    full_name: raw.full_name ?? null,
    email: raw.email ?? null,
    nationality: raw.nationality ?? null,
    current_level: raw.current_level ?? null,
    target_level: raw.target_level ?? null,
    intended_field: raw.intended_field ?? null,
    grade_avg: raw.grade_avg !== null && raw.grade_avg !== undefined ? Number(raw.grade_avg) : null,
    grade_scale: raw.grade_scale !== null && raw.grade_scale !== undefined ? Number(raw.grade_scale) : null,
    languages: Array.isArray(raw.languages) ? raw.languages : [],
    skills: Array.isArray(raw.skills) ? raw.skills : [],
    experiences: Array.isArray(raw.experiences) ? raw.experiences : [],
    career_objective: raw.career_objective ?? null,
    preferred_countries: Array.isArray(raw.preferred_countries) ? raw.preferred_countries : [],
    created_at: raw.created_at,
    updated_at: raw.updated_at,
  };
}

export const getProfile: ProfileRepo["getProfile"] = async () => {
  const userId = await requireUserId();
  const profiles = store.get();
  const existing = profiles[userId];
  if (!existing) return null;
  return normalizeProfile(existing);
};

export const upsertProfile: ProfileRepo["upsertProfile"] = async (patch: ProfileInput) => {
  const userId = await requireUserId();
  const sessionUser = await getSessionUser();
  const timestamp = nowISO();

  const updated = store.update((profiles) => {
    const current: Profile = profiles[userId] ?? {
      id: userId,
      full_name: sessionUser?.full_name ?? null,
      email: sessionUser?.email ?? null,
      nationality: null,
      current_level: null,
      target_level: null,
      intended_field: null,
      grade_avg: null,
      grade_scale: null,
      languages: [],
      skills: [],
      experiences: [],
      career_objective: null,
      preferred_countries: [],
      created_at: timestamp,
      updated_at: timestamp,
    };

    const next = normalizeProfile({
      ...current,
      ...patch,
      id: userId,
      updated_at: timestamp,
    });

    return {
      ...profiles,
      [userId]: next,
    };
  });

  return normalizeProfile(updated[userId]);
};
