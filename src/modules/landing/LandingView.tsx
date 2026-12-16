"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AlertCircle, ArrowRight, CalendarCheck, Compass, FileText, UserRound } from "lucide-react";
import { Button, Card, EmptyState, Spinner } from "@/components/ui";
import { BlogCard } from "@/modules/blogs/BlogCard";
import { listBlogs } from "@/repos/blogs";
import type { Blog } from "@/types";

const STEPS = [
  {
    step: "1",
    title: "Complete your profile",
    description: "Add your education level, intended field, GPA, languages, skills, and experiences once.",
    icon: UserRound,
  },
  {
    step: "2",
    title: "Check compatibility",
    description: "Instantly see which scholarships and internships you are eligible for, with transparent rule checks.",
    icon: Compass,
  },
  {
    step: "3",
    title: "Prepare documents",
    description: "Build a structured CV, draft field-tailored motivation letters, and review them before submission.",
    icon: FileText,
  },
  {
    step: "4",
    title: "Track every deadline",
    description: "Follow your applications from Preparing to Accepted with 7-day reminders and interview events.",
    icon: CalendarCheck,
  },
];

export function LandingView() {
  const [recentBlogs, setRecentBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadBlogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const all = await listBlogs();
      setRecentBlogs(all.slice(0, 3));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load recent articles.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBlogs();
  }, [loadBlogs]);

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="max-w-3xl space-y-6">
            <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              Scholarships &amp; Internships Management System
            </span>
            <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
              Find eligible opportunities, prepare stronger applications, never miss a deadline.
            </h1>
            <p className="text-lg leading-relaxed text-slate-600">
              SIMS brings profile-based eligibility matching, CV &amp; motivation letter preparation, document
              packages, and application tracking into one focused student workspace.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
              >
                Create free account <ArrowRight size={16} />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50"
              >
                Log in
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="mb-8 space-y-2">
          <h2 className="text-2xl font-bold text-slate-900">How SIMS works</h2>
          <p className="text-sm text-slate-600">Four clear steps from profile setup to submission tracking.</p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ step, title, description, icon: Icon }) => (
            <Card key={step} className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
                  <Icon size={18} />
                </span>
                <span className="text-xs font-semibold text-slate-400">Step {step}</span>
              </div>
              <h3 className="font-semibold text-slate-900">{title}</h3>
              <p className="text-sm leading-relaxed text-slate-600">{description}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Recent 3 blogs */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-2xl font-bold text-slate-900">Recent Student Guides</h2>
              <p className="text-sm text-slate-600">Advice on scholarships, technical CVs, letters, and interviews.</p>
            </div>
            <Link
              href="/blogs"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-800"
            >
              View all articles <ArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <div className="flex min-h-[20vh] items-center justify-center">
              <Spinner />
            </div>
          ) : error ? (
            <Card className="space-y-3 border-red-200 bg-red-50">
              <div className="flex items-center gap-2 text-red-800">
                <AlertCircle size={18} />
                <h3 className="font-semibold">Unable to load recent articles</h3>
              </div>
              <p className="text-sm text-red-700">{error}</p>
              <Button type="button" variant="secondary" onClick={loadBlogs}>
                Try again
              </Button>
            </Card>
          ) : recentBlogs.length === 0 ? (
            <EmptyState
              title="No articles published yet"
              description="Check back soon for scholarship and internship preparation guides."
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {recentBlogs.map((blog) => (
                <BlogCard key={blog.id} blog={blog} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <Card className="flex flex-col items-start justify-between gap-6 border-indigo-200 bg-indigo-700 p-8 text-white sm:flex-row sm:items-center">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold">Ready to organize your next application?</h2>
            <p className="max-w-xl text-sm text-indigo-100">
              Sign up in seconds to check your eligibility across opportunities, or log in to resume your workspace.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
            >
              Register now
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-lg border border-indigo-400 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600"
            >
              Log in
            </Link>
          </div>
        </Card>
      </section>
    </div>
  );
}
