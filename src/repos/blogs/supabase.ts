// OWNER: P2. Live blogs repository backed by Supabase `blogs` table.
import { getSupabase } from "@/lib/supabase/client";
import { nowISO } from "@/lib/utils";
import type { Blog } from "@/types";
import type { BlogsRepo } from "./index";

function normalizeBlog(row: Record<string, unknown>): Blog {
  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    cover_image: (row.cover_image as string | null) ?? null,
    category: String(row.category),
    author: String(row.author),
    published_at: String(row.published_at),
    content: String(row.content),
    sources: Array.isArray(row.sources) ? (row.sources as Blog["sources"]) : [],
    opportunity_id: (row.opportunity_id as string | null) ?? null,
    created_at: String(row.created_at ?? nowISO()),
  };
}

export const listBlogs: BlogsRepo["listBlogs"] = async () => {
  const { data, error } = await getSupabase()
    .from("blogs")
    .select("*")
    .order("published_at", { ascending: false });

  if (error) throw error;
  return (data ?? []).map((row) => normalizeBlog(row as Record<string, unknown>));
};

export const getBlogBySlug: BlogsRepo["getBlogBySlug"] = async (slug: string) => {
  const { data, error } = await getSupabase()
    .from("blogs")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;
  return normalizeBlog(data as Record<string, unknown>);
};
