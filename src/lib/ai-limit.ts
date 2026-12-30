// OWNER: Person 1. Daily AI usage limit. Server-only (API routes).
import { isLive } from "@/lib/data-mode";
import { getServerSupabase } from "@/lib/supabase/server";

export type AiKind = "review" | "explain" | "letter";
export interface QuotaResult {
  ok: boolean;
  used: number;
  limit: number;
}

/** V1.1 baseline per-student daily limits by AI feature. */
export const AI_DAILY_LIMITS: Record<AiKind, number> = {
  letter: 3,
  review: 3,
  explain: 5,
};

const LIMIT_ENV_KEYS: Record<AiKind, string> = {
  letter: "AI_DAILY_LIMIT_LETTER",
  review: "AI_DAILY_LIMIT_REVIEW",
  explain: "AI_DAILY_LIMIT_EXPLAIN",
};

function limitFor(kind: AiKind): number {
  const raw = process.env[LIMIT_ENV_KEYS[kind]];
  if (raw !== undefined && raw.trim() !== "") {
    const parsed = Number.parseInt(raw, 10);
    if (Number.isFinite(parsed) && parsed >= 0) return parsed;
  }
  return AI_DAILY_LIMITS[kind];
}

const memory = new Map<string, number>(); // mock mode: "userId|kind|YYYY-MM-DD" -> count

/** Checks the per-feature daily limit and, if allowed, records one use. */
export async function consumeAiQuota(userId: string, kind: AiKind): Promise<QuotaResult> {
  const max = limitFor(kind);
  const day = new Date().toISOString().slice(0, 10);

  if (!isLive) {
    const k = `${userId}|${kind}|${day}`;
    const used = memory.get(k) ?? 0;
    if (used >= max) return { ok: false, used, limit: max };
    memory.set(k, used + 1);
    return { ok: true, used: used + 1, limit: max };
  }

  const supabase = await getServerSupabase();
  const { count, error: countError } = await supabase
    .from("ai_usage")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("kind", kind)
    .gte("created_at", `${day}T00:00:00Z`);
  if (countError) throw new Error(`Failed to check AI quota (${countError.code ?? "db_error"})`);

  const used = count ?? 0;
  if (used >= max) return { ok: false, used, limit: max };

  const { error: insertError } = await supabase.from("ai_usage").insert({ user_id: userId, kind });
  if (insertError) throw new Error(`Failed to record AI quota (${insertError.code ?? "db_error"})`);

  return { ok: true, used: used + 1, limit: max };
}
