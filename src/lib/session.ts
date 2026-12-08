// OWNER: Person 1. Client-side current-user helper for repositories.
import { isLive } from "@/lib/data-mode";
import { getSupabase } from "@/lib/supabase/client";
import { DEMO_USER } from "@/seed/demo-user";

export interface SessionUser {
  id: string;
  email: string;
  full_name: string;
}

export const MOCK_SESSION_KEY = "sims.mock.session";

export function readMockSession(): SessionUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(MOCK_SESSION_KEY);
    return raw ? (JSON.parse(raw) as SessionUser) : null;
  } catch {
    return null;
  }
}

export function writeMockSession(user: SessionUser | null) {
  if (user) window.localStorage.setItem(MOCK_SESSION_KEY, JSON.stringify(user));
  else window.localStorage.removeItem(MOCK_SESSION_KEY);
}

export async function getSessionUser(): Promise<SessionUser | null> {
  if (!isLive) return readMockSession();
  const { data } = await getSupabase().auth.getUser();
  const u = data.user;
  if (!u) return null;
  return { id: u.id, email: u.email ?? "", full_name: (u.user_metadata?.full_name as string) ?? "" };
}

/** Use inside repos. In mock mode falls back to the demo user id. */
export async function requireUserId(): Promise<string> {
  const u = await getSessionUser();
  if (u) return u.id;
  if (!isLive) return DEMO_USER.id;
  throw new Error("Not signed in");
}
