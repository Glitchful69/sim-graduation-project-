"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import { AlertCircle, ArrowLeft, Calendar, Clock, Compass, ExternalLink, User } from "lucide-react";
import { Badge, Button, Card, EmptyState, Spinner } from "@/components/ui";
import { FIELD_LABELS, OPPORTUNITY_TYPE_LABELS } from "@/lib/enums";
import { getBlogBySlug, listBlogs } from "@/repos/blogs";
import { getOpportunity } from "@/repos/opportunities";
import type { Blog, Opportunity } from "@/types";
import { BlogCard } from "./BlogCard";
import { formatDisplayDate, getReadingTimeMinutes } from "./utils";

export function BlogArticleView({ slug }: { slug: string }) {
  const [blog, setBlog] = useState<Blog | null>(null);
  const [related, setRelated] = useState<Blog[]>([]);
  const [opportunity, setOpportunity] = useState<Opportunity | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [article, allBlogs] = await Promise.all([getBlogBySlug(slug), listBlogs()]);
      setBlog(article);
      if (article) {
        const sameCategory = allBlogs
          .filter((b) => b.category === article.category && b.slug !== article.slug)
          .slice(0, 3);
        setRelated(sameCategory);

        if (article.opportunity_id) {
          try {
            const opp = await getOpportunity(article.opportunity_id);
            setOpportunity(opp);
          } catch {
            setOpportunity(null);
          }
        } else {
          setOpportunity(null);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load article.");
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <Card className="space-y-3 border-red-200 bg-red-50">
          <div className="flex items-center gap-2 text-red-800">
            <AlertCircle size={18} />
            <h1 className="font-semibold">Unable to load article</h1>
          </div>
          <p className="text-sm text-red-700">{error}</p>
          <div className="flex gap-2">
            <Button type="button" variant="secondary" onClick={load}>
              Try again
            </Button>
            <Link href="/blogs" className="inline-flex items-center px-3 py-2 text-sm text-slate-700 hover:underline">
              Back to blogs
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <EmptyState
          title="Article not found"
          description="The article you are looking for does not exist or may have been moved."
          action={
            <Link
              href="/blogs"
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              <ArrowLeft size={16} /> Back to all blogs
            </Link>
          }
        />
      </div>
    );
  }

  const readingMinutes = getReadingTimeMinutes(blog.content);

  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Link
        href="/blogs"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-700"
      >
        <ArrowLeft size={15} /> Back to blogs
      </Link>

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
          <Badge tone="blue">{blog.category}</Badge>
          <span className="inline-flex items-center gap-1">
            <User size={13} /> {blog.author}
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar size={13} /> {formatDisplayDate(blog.published_at)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock size={13} /> {readingMinutes} min read
          </span>
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">{blog.title}</h1>

        {blog.cover_image && (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={blog.cover_image} alt={blog.title} className="max-h-80 w-full object-cover" />
          </div>
        )}
      </header>

      <div className="mt-8 space-y-4 text-base leading-relaxed text-slate-700">
        <ReactMarkdown
          components={{
            h1: ({ children }) => <h2 className="mt-8 text-2xl font-bold text-slate-900">{children}</h2>,
            h2: ({ children }) => <h2 className="mt-8 text-xl font-bold text-slate-900">{children}</h2>,
            h3: ({ children }) => <h3 className="mt-6 text-lg font-semibold text-slate-900">{children}</h3>,
            p: ({ children }) => <p className="leading-7 text-slate-700">{children}</p>,
            ul: ({ children }) => <ul className="list-disc space-y-1.5 pl-6 text-slate-700">{children}</ul>,
            ol: ({ children }) => <ol className="list-decimal space-y-1.5 pl-6 text-slate-700">{children}</ol>,
            li: ({ children }) => <li className="leading-7">{children}</li>,
            strong: ({ children }) => <strong className="font-semibold text-slate-900">{children}</strong>,
            blockquote: ({ children }) => (
              <blockquote className="border-l-4 border-indigo-300 bg-indigo-50/50 py-2 pl-4 italic text-slate-700">
                {children}
              </blockquote>
            ),
            a: ({ href, children }) => (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-indigo-600 underline hover:text-indigo-800"
              >
                {children}
              </a>
            ),
          }}
        >
          {blog.content}
        </ReactMarkdown>
      </div>

      {/* Linked Opportunity Callout */}
      {blog.opportunity_id && (
        <Card className="mt-10 border-indigo-200 bg-indigo-50/70">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">Featured Opportunity</p>
              {opportunity ? (
                <>
                  <h2 className="text-lg font-semibold text-slate-900">{opportunity.title}</h2>
                  <p className="text-sm text-slate-600">
                    {opportunity.organization} · {OPPORTUNITY_TYPE_LABELS[opportunity.type]} ·{" "}
                    {FIELD_LABELS[opportunity.field]} · Deadline: {formatDisplayDate(opportunity.deadline)}
                  </p>
                </>
              ) : (
                <p className="text-sm text-slate-700">
                  Explore how your academic profile matches this opportunity in SIMS.
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {opportunity?.official_url && (
                <a
                  href={opportunity.official_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
                >
                  Official site <ExternalLink size={14} />
                </a>
              )}
              <Link
                href={opportunity ? `/compatibility/${opportunity.id}` : "/compatibility"}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                <Compass size={15} /> Check compatibility
              </Link>
            </div>
          </div>
        </Card>
      )}

      {/* Sources */}
      {Array.isArray(blog.sources) && blog.sources.length > 0 && (
        <section className="mt-10 border-t border-slate-200 pt-6">
          <h2 className="text-base font-semibold text-slate-900">Sources &amp; Further Reading</h2>
          <ul className="mt-3 space-y-2">
            {blog.sources.map((src, idx) => (
              <li key={`${src.url}-${idx}`}>
                <a
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm text-indigo-600 hover:text-indigo-800 hover:underline"
                >
                  <ExternalLink size={14} />
                  {src.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Related Articles */}
      <section className="mt-12 border-t border-slate-200 pt-8">
        <h2 className="mb-5 text-xl font-bold text-slate-900">Related in {blog.category}</h2>
        {related.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <BlogCard key={item.id} blog={item} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No other articles in this category yet"
            description="Browse all guides to explore more scholarship and internship advice."
          />
        )}
      </section>
    </article>
  );
}
