"use client";
// OWNER: P2. Public shell (header + footer) shared by the landing and blog pages.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { GraduationCap, Menu, X } from "lucide-react";
import { PUBLIC_NAV } from "@/lib/nav";
import { useSession } from "@/modules/auth/useSession";

const PRIMARY_LINK =
  "inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2";

const NAV_LINK =
  "whitespace-nowrap rounded-md text-slate-600 transition hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2";

// Landing-page sections, then the shared public nav (minus "Log in", which sits with the auth actions).
const SITE_NAV = [
  { href: "/#home", label: "Home" },
  { href: "/#about", label: "About us" },
  { href: "/#services", label: "Services" },
  { href: "/#how-it-works", label: "How it works" },
  ...PUBLIC_NAV.filter((item) => item.href !== "/login"),
];

function Logo() {
  return (
    <Link
      href="/#home"
      className="inline-flex shrink-0 items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
      aria-label="SIMS home"
    >
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
        <GraduationCap size={18} aria-hidden="true" />
      </span>
      <span className="text-lg font-bold tracking-tight text-slate-900">SIMS</span>
    </Link>
  );
}

export function PublicShell({ children }: { children: ReactNode }) {
  const { user, loading } = useSession();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const year = new Date().getFullYear();

  // Close the mobile menu on navigation and on Escape.
  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const isActive = (href: string) => !href.startsWith("/#") && pathname.startsWith(href);

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-slate-50 font-sans text-slate-900">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-indigo-700 focus:shadow-lg"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/75">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Logo />

          <nav aria-label="Primary" className="hidden items-center gap-6 text-sm font-medium lg:flex">
            {SITE_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={
                  isActive(item.href)
                    ? "whitespace-nowrap rounded-md text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                    : NAV_LINK
                }
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2 text-sm font-medium sm:gap-4">
            <div className="hidden items-center gap-4 sm:flex">
              {loading ? (
                // Same footprint as the auth actions, so the header doesn't jump once the session resolves.
                <span aria-hidden="true" className="invisible inline-flex items-center gap-4">
                  <span>Log in</span>
                  <span className={PRIMARY_LINK}>Create account</span>
                </span>
              ) : user ? (
                <Link href="/dashboard" className={PRIMARY_LINK}>
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link href="/login" className={NAV_LINK}>
                    Log in
                  </Link>
                  <Link href="/register" className={PRIMARY_LINK}>
                    Create account
                  </Link>
                </>
              )}
            </div>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 lg:hidden"
            >
              {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div id="mobile-menu" className="border-t border-slate-200 bg-white lg:hidden">
            <nav aria-label="Mobile" className="mx-auto flex max-w-6xl flex-col px-4 py-3 text-sm font-medium sm:px-6">
              {SITE_NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={`rounded-lg px-3 py-2.5 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    isActive(item.href) ? "text-indigo-700" : "text-slate-700"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              {!loading && (
                <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3 sm:hidden">
                  {user ? (
                    <Link href="/dashboard" onClick={() => setMenuOpen(false)} className={PRIMARY_LINK}>
                      Dashboard
                    </Link>
                  ) : (
                    <>
                      <Link
                        href="/login"
                        onClick={() => setMenuOpen(false)}
                        className="inline-flex items-center justify-center rounded-lg border border-slate-300 px-4 py-2 text-slate-800 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                      >
                        Log in
                      </Link>
                      <Link href="/register" onClick={() => setMenuOpen(false)} className={PRIMARY_LINK}>
                        Create account
                      </Link>
                    </>
                  )}
                </div>
              )}
            </nav>
          </div>
        )}
      </header>

      <main id="main" className="flex-1">
        {children}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="flex flex-col gap-8 sm:flex-row sm:justify-between">
            <div className="max-w-sm space-y-3">
              <Logo />
              <p className="text-sm leading-relaxed text-slate-600">
                Check your eligibility, prepare your CV and letters, and track every scholarship and internship
                deadline in one place.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-8 text-sm sm:gap-16">
              <div className="space-y-3">
                <p className="font-semibold text-slate-900">Explore</p>
                <ul className="space-y-2">
                  {SITE_NAV.filter((item) => item.href !== "/#home").map((item) => (
                    <li key={item.href}>
                      <Link href={item.href} className={NAV_LINK}>
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="space-y-3">
                <p className="font-semibold text-slate-900">Account</p>
                <ul className="space-y-2">
                  {user ? (
                    <li>
                      <Link href="/dashboard" className={NAV_LINK}>
                        Dashboard
                      </Link>
                    </li>
                  ) : (
                    <>
                      <li>
                        <Link href="/login" className={NAV_LINK}>
                          Log in
                        </Link>
                      </li>
                      <li>
                        <Link href="/register" className={NAV_LINK}>
                          Create account
                        </Link>
                      </li>
                    </>
                  )}
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <p>© {year} SIMS · Scholarships &amp; Internships Management System</p>
            <nav aria-label="Legal" className="flex items-center gap-6">
              <Link href="/privacy" className={NAV_LINK}>
                Privacy Policy
              </Link>
              <Link href="/terms" className={NAV_LINK}>
                Terms of Use
              </Link>
            </nav>
          </div>
        </div>
      </footer>
    </div>
  );
}
