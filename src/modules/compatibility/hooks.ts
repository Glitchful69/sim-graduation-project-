"use client";
// OWNER: P3. Hooks for the compatibility pages.
import { useCallback, useEffect, useState } from "react";
import { toggleSaved } from "@/repos/saved";
import type { SavedOpportunity } from "@/types";

/**
 * Calls `refresh` when the user comes back to the tab/window, or when mock data changes in another tab.
 * Used to recompute compatibility after the profile is edited elsewhere.
 */
export function useRefreshOnFocus(refresh: () => void) {
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") refresh();
    };
    const onStorage = (e: StorageEvent) => {
      if (!e.key || e.key.startsWith("sims.mock.")) refresh();
    };
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("storage", onStorage);
    };
  }, [refresh]);
}

function withFlag(set: Set<string>, id: string, on: boolean): Set<string> {
  const next = new Set(set);
  if (on) next.add(id);
  else next.delete(id);
  return next;
}

/** Bookmark state with optimistic toggling and rollback on error. */
export function useSavedToggle() {
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [pending, setPending] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);

  const setFromRows = useCallback((rows: SavedOpportunity[]) => {
    setSavedIds(new Set(rows.map((r) => r.opportunity_id)));
  }, []);

  const toggle = useCallback(
    async (id: string) => {
      if (pending.has(id)) return;
      const wasSaved = savedIds.has(id);
      setError(null);
      setPending((p) => withFlag(p, id, true));
      setSavedIds((s) => withFlag(s, id, !wasSaved));
      try {
        const nowSaved = await toggleSaved(id);
        setSavedIds((s) => withFlag(s, id, nowSaved));
      } catch {
        setSavedIds((s) => withFlag(s, id, wasSaved));
        setError("Couldn't update your saved opportunities. Please try again.");
      } finally {
        setPending((p) => withFlag(p, id, false));
      }
    },
    [pending, savedIds],
  );

  return { savedIds, pending, error, setFromRows, toggle };
}
