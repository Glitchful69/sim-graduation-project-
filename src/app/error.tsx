"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AlertCircle, GraduationCap, LayoutDashboard, RotateCcw } from "lucide-react";
import { Button, Card } from "@/components/ui";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      console.error("[SIMS error boundary]", error);
    }
  }, [error]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <Card className="w-full max-w-md space-y-6 p-8 text-center shadow-sm">
        <div className="flex flex-col items-center gap-3">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <GraduationCap size={22} aria-hidden="true" />
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
            <AlertCircle size={13} aria-hidden="true" /> Unexpected error
          </span>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Something went wrong</h1>
          <p className="text-sm leading-relaxed text-slate-600">
            We hit an unexpected snag while rendering this page. Your saved profile, documents, and tracked applications
            are safe — try again or return to your dashboard.
          </p>
        </div>

        <div className="flex flex-col justify-center gap-2.5 sm:flex-row">
          <Button type="button" onClick={reset}>
            <RotateCcw size={15} aria-hidden="true" />
            Try again
          </Button>
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
          >
            <LayoutDashboard size={15} aria-hidden="true" />
            Back to dashboard
          </Link>
        </div>
      </Card>
    </main>
  );
}
