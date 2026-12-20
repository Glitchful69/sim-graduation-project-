import Link from "next/link";
import { ArrowRight, Clock, User } from "lucide-react";
import { Badge, Card } from "@/components/ui";
import type { Blog } from "@/types";
import { formatDisplayDate, getMarkdownExcerpt, getReadingTimeMinutes } from "./utils";

export function BlogCard({ blog }: { blog: Blog }) {
  const readingMinutes = getReadingTimeMinutes(blog.content);
  const excerpt = getMarkdownExcerpt(blog.content, 130);

  return (
    <Card className="flex flex-col overflow-hidden p-0 transition hover:border-indigo-300 hover:shadow-md">
      <Link href={`/blogs/${blog.slug}`} className="block bg-slate-100">
        {blog.cover_image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={blog.cover_image}
            alt={blog.title}
            className="h-44 w-full object-cover"
          />
        ) : (
          <div className="flex h-44 w-full items-center justify-center bg-gradient-to-br from-indigo-600 to-indigo-800 px-6 text-center text-sm font-semibold text-white">
            {blog.category}
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <Badge tone="blue">{blog.category}</Badge>
          <span className="inline-flex items-center gap-1 text-xs text-slate-500">
            <Clock size={12} /> {readingMinutes} min read
          </span>
        </div>

        <h3 className="text-lg font-semibold leading-snug text-slate-900">
          <Link href={`/blogs/${blog.slug}`} className="hover:text-indigo-700">
            {blog.title}
          </Link>
        </h3>

        <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{excerpt}</p>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <User size={12} /> {blog.author} · {formatDisplayDate(blog.published_at)}
          </span>
          <Link
            href={`/blogs/${blog.slug}`}
            className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:text-indigo-800"
          >
            Read <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </Card>
  );
}
