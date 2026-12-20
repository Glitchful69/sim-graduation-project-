// OWNER: P2. Mock blogs repository backed by seed/blogs.ts.
import { BLOGS } from "@/seed/blogs";
import type { Blog } from "@/types";
import type { BlogsRepo } from "./index";

function normalizeBlog(b: Blog): Blog {
  return {
    ...b,
    cover_image: b.cover_image ?? null,
    sources: Array.isArray(b.sources) ? b.sources : [],
    opportunity_id: b.opportunity_id ?? null,
  };
}

export const listBlogs: BlogsRepo["listBlogs"] = async () => {
  return BLOGS.map(normalizeBlog).sort((a, b) => b.published_at.localeCompare(a.published_at));
};

export const getBlogBySlug: BlogsRepo["getBlogBySlug"] = async (slug: string) => {
  const found = BLOGS.find((b) => b.slug === slug);
  return found ? normalizeBlog(found) : null;
};
