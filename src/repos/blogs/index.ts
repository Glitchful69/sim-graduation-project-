// OWNER: P2. The interface below is the contract; do not change signatures without telling the team.
// Components import ONLY from "@/repos/blogs". The mode switch lives here.
import type * as T from "@/types";
import { isLive } from "@/lib/data-mode";
import * as mock from "./mock";
import * as live from "./supabase";

export interface BlogsRepo {
  listBlogs(): Promise<T.Blog[]>;
  getBlogBySlug(slug: string): Promise<T.Blog | null>;
}

const impl: BlogsRepo = isLive ? live : mock;

export const listBlogs: BlogsRepo["listBlogs"] = (...args) => impl.listBlogs(...args);
export const getBlogBySlug: BlogsRepo["getBlogBySlug"] = (...args) => impl.getBlogBySlug(...args);
