"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, Search } from "lucide-react";
import { Button, Card, EmptyState, Spinner } from "@/components/ui";
import { cn } from "@/lib/utils";
import { listBlogs } from "@/repos/blogs";
import type { Blog } from "@/types";
import { BlogCard } from "./BlogCard";

export function BlogsListView() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listBlogs();
      setBlogs(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load articles.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(blogs.map((b) => b.category))).sort();
    return ["All", ...unique];
  }, [blogs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return blogs.filter((b) => {
      if (selectedCategory !== "All" && b.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.content.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q)
      );
    });
  }, [blogs, selectedCategory, query]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Student Guides &amp; Resources</h1>
        <p className="max-w-2xl text-sm text-slate-600">
          Practical guides on scholarship planning, technical CVs, motivation letters, and committee interviews.
        </p>
      </div>

      {/* Filters */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-sm font-medium transition",
                  active
                    ? "bg-indigo-600 text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100",
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles..."
            aria-label="Search articles"
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex min-h-[30vh] items-center justify-center">
          <Spinner />
        </div>
      ) : error ? (
        <Card className="space-y-3 border-red-200 bg-red-50">
          <div className="flex items-center gap-2 text-red-800">
            <AlertCircle size={18} />
            <h2 className="font-semibold">Unable to load articles</h2>
          </div>
          <p className="text-sm text-red-700">{error}</p>
          <Button type="button" variant="secondary" onClick={load}>
            Try again
          </Button>
        </Card>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No matching articles"
          description={
            blogs.length === 0
              ? "No blog articles have been published yet."
              : "Try a different keyword or reset your category filter."
          }
          action={
            blogs.length > 0 ? (
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setSelectedCategory("All");
                  setQuery("");
                }}
              >
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((blog) => (
            <BlogCard key={blog.id} blog={blog} />
          ))}
        </div>
      )}
    </div>
  );
}
