// OWNER: P2. STUB from Person 1: replace each function with a real implementation.
// Must return exactly the shapes declared in ./index.ts.
import { notImplemented } from "@/lib/utils";
import type { BlogsRepo } from "./index";

export const listBlogs: BlogsRepo["listBlogs"] = () => notImplemented("blogs.listBlogs (supabase)");
export const getBlogBySlug: BlogsRepo["getBlogBySlug"] = () => notImplemented("blogs.getBlogBySlug (supabase)");
