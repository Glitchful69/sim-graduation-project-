// Presentational frame for /login and /register: a branded photo panel beside the existing AuthForm.
// AuthForm (P1, src/modules/auth) is rendered unchanged as {children}.
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, CheckCircle2, GraduationCap } from "lucide-react";

const POINTS = [
  "See which scholarships and internships you qualify for, and why",
  "Build your CV and motivation letters in one workspace",
  "Never miss a deadline or interview",
];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen font-sans lg:grid-cols-2">
      {/* Brand panel (desktop only) */}
      <aside className="relative hidden overflow-hidden bg-slate-900 lg:block">
        <Image
          src="/images/hero-campus.jpg"
          alt=""
          fill
          priority
          sizes="50vw"
          className="object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/70 to-indigo-950/40" />

        <div className="relative flex h-full flex-col justify-between p-10 text-white xl:p-14">
          <Link href="/" className="inline-flex w-fit items-center gap-2" aria-label="SIMS home">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500 text-white">
              <GraduationCap size={20} aria-hidden="true" />
            </span>
            <span className="text-xl font-bold tracking-tight">SIMS</span>
          </Link>

          <div className="max-w-md">
            <h2 className="text-3xl font-bold tracking-tight text-balance">
              Your scholarships and internships, organized in one place.
            </h2>
            <ul className="mt-8 space-y-3">
              {POINTS.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm leading-relaxed text-slate-200">
                  <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-400" aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="text-xs text-slate-400">Scholarships &amp; Internships Management System</p>
        </div>
      </aside>

      {/* Form side: AuthForm brings its own full-height, centered layout */}
      <div className="relative">
        <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" className="inline-flex items-center gap-2 lg:invisible" aria-label="SIMS home">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <GraduationCap size={18} aria-hidden="true" />
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-900">SIMS</span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-medium text-slate-600 transition hover:text-slate-900"
          >
            <ArrowLeft size={15} aria-hidden="true" />
            Back to home
          </Link>
        </div>
        {children}
      </div>
    </div>
  );
}
