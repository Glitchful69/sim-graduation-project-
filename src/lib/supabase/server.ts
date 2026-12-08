// OWNER: Person 1. Server Supabase client for API routes (reads the auth cookie).
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { isLive } from "@/lib/data-mode";
import { DEMO_USER } from "@/seed/demo-user";

export async function getServerSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Missing Supabase env vars");
  const store = await cookies();
  return createServerClient(url, key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          /* called from a Server Component: ignore */
        }
      },
    },
  });
}

/** Current user id for API routes. Mock mode returns the demo user. Null = not signed in. */
export async function getServerUserId(): Promise<string | null> {
  if (!isLive) return DEMO_USER.id;
  const supabase = await getServerSupabase();
  const { data } = await supabase.auth.getUser();
  return data.user?.id ?? null;
}
