// OWNER: Person 1. Daily AI usage limit. Server-only (API routes).
import { isLive } from "@/lib/data-mode";
import { getServerSupabase } from "@/lib/supabase/server";

export type AiKind = "review" | "explain" | "letter";
export interface QuotaResult {
  ok: boolean;
  used: number;
  limit: number;
}

const limit = () => Number(process.env.AI_DAILY_LIMIT) || 10;
const memory = new Map<string, number>(); // mock mode: "userId|YYYY-MM-DD" -> count

/** Checks the daily limit and, if allowed, records one use. */
export async function consumeAiQuota(userId: string, kind: AiKind): Promise<QuotaResult> {
  const max = limit();
  const day = new Date().toISOString().slice(0, 10);

  if (!isLive) {
    const k = `${userId}|${day}`;
    const used = memory.get(k) ?? 0;
    if (used >= max) return { ok: false, used, limit: max };
    memory.set(k, used + 1);
    return { ok: true, used: used + 1, limit: max };
  }

  const supabase = await getServerSupabase();
  const { count } = await supabase
    .from("ai_usage")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .gte("created_at", `${day}T00:00:00Z`);
  const used = count ?? 0;
  if (used >= max) return { ok: false, used, limit: max };
  await supabase.from("ai_usage").insert({ user_id: userId, kind });
  return { ok: true, used: used + 1, limit: max };
}
