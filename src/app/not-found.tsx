import Link from "next/link";
import { ArrowLeft, GraduationCap, LayoutDashboard } from "lucide-react";
import { Badge, Card } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <Card className="w-full max-w-md space-y-6 p-8 text-center shadow-sm">
        <div className="flex flex-col items-center gap-3">
          <Link
            href="/"
            aria-label="SIMS home"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
          >
            <GraduationCap size={22} aria-hidden="true" />
          </Link>
          <Badge tone="blue">404 · Page not found</Badge>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            We couldn&apos;t find that page
          </h1>
          <p className="text-sm leading-relaxed text-slate-600">
            The page you&apos;re looking for doesn&apos;t exist or may have been moved. Head back to SIMS to continue
            exploring opportunities and managing your applications.
          </p>
        </div>

        <div className="flex flex-col justify-center gap-2.5 sm:flex-row">
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
          >
            <LayoutDashboard size={15} aria-hidden="true" />
            Go to dashboard
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
          >
            <ArrowLeft size={15} aria-hidden="true" />
            Back to home
          </Link>
        </div>
      </Card>
    </main>
  );
}
