"use client";
// OWNER: P1. Same shape in mock and live mode.
import { useCallback, useEffect, useState } from "react";
import { isLive } from "@/lib/data-mode";
import {
  getSessionUser,
  readMockSession,
  writeMockSession,
  type SessionUser,
} from "@/lib/session";
import { getSupabase } from "@/lib/supabase/client";
import { DEMO_USER } from "@/seed/demo-user";

export interface SessionApi {
  user: SessionUser | null;
  loading: boolean;
  /** Returns an error message, or null on success. */
  signIn(email: string, password: string): Promise<string | null>;
  signUp(fullName: string, email: string, password: string): Promise<string | null>;
  /** Mock mode only: sign in as the demo student. */
  demoLogin(): void;
  signOut(): Promise<void>;
}

export function useSession(): SessionApi {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getSessionUser()
      .then((u) => active && setUser(u))
      .catch(() => active && setUser(null))
      .finally(() => active && setLoading(false));
    if (!isLive) return () => void (active = false);
    const { data } = getSupabase().auth.onAuthStateChange(() => {
      getSessionUser()
        .then((u) => {
          if (active) setUser(u);
        })
        .catch(() => {
          if (active) setUser(null);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!isLive) {
      const u = { ...DEMO_USER, email: email || DEMO_USER.email };
      writeMockSession(u);
      setUser(u);
      return null;
    }
    const { error } = await getSupabase().auth.signInWithPassword({ email, password });
    if (error) return error.message;
    setUser(await getSessionUser());
    return null;
  }, []);

  const signUp = useCallback(async (fullName: string, email: string, password: string) => {
    if (!isLive) {
      const u = { ...DEMO_USER, full_name: fullName || DEMO_USER.full_name, email: email || DEMO_USER.email };
      writeMockSession(u);
      setUser(u);
      return null;
    }
    const { error } = await getSupabase().auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    if (error) return error.message;
    setUser(await getSessionUser());
    return null;
  }, []);

  const demoLogin = useCallback(() => {
    writeMockSession(DEMO_USER);
    setUser(readMockSession());
  }, []);

  const signOut = useCallback(async () => {
    if (isLive) await getSupabase().auth.signOut();
    else writeMockSession(null);
    setUser(null);
  }, []);

  return { user, loading, signIn, signUp, demoLogin, signOut };
}
