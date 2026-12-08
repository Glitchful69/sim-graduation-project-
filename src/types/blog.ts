import type { ISODate, ISODateTime, UUID } from "./db";

export interface BlogSource {
  label: string;
  url: string;
}

export interface Blog {
  id: UUID;
  slug: string;
  title: string;
  cover_image: string | null;
  category: string;
  author: string;
  published_at: ISODate;
  content: string; // markdown; reading time computed in app
  sources: BlogSource[];
  opportunity_id: UUID | null;
  created_at: ISODateTime;
}
