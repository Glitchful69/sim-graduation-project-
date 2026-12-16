"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { GraduationCap } from "lucide-react";
import { PUBLIC_NAV } from "@/lib/nav";
import { useSession } from "@/modules/auth/useSession";

export function PublicShell({ children }: { children: ReactNode }) {
  const { user } = useSession();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link href="/" className="inline-flex items-center gap-2 text-lg font-bold text-indigo-700">
            <GraduationCap size={22} />
            <span>SIMS</span>
          </Link>

          <nav className="flex items-center gap-4 text-sm font-medium">
            {PUBLIC_NAV.filter((item) => !(user && item.href === "/login")).map((item) => (
              <Link key={item.href} href={item.href} className="text-slate-600 hover:text-slate-900">
                {item.label}
              </Link>
            ))}
            {user ? (
              <Link
                href="/dashboard"
                className="rounded-lg bg-indigo-600 px-3.5 py-2 text-white hover:bg-indigo-700"
              >
                Dashboard
              </Link>
            ) : (
              <Link
                href="/register"
                className="rounded-lg bg-indigo-600 px-3.5 py-2 text-white hover:bg-indigo-700"
              >
                Get started
              </Link>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-xs text-slate-500 sm:px-6">
          <p>SIMS — Scholarships &amp; Internships Management System</p>
          <div className="flex items-center gap-4">
            <Link href="/blogs" className="hover:text-slate-800">
              Blogs
            </Link>
            <Link href="/login" className="hover:text-slate-800">
              Log in
            </Link>
            <Link href="/register" className="hover:text-slate-800">
              Register
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
