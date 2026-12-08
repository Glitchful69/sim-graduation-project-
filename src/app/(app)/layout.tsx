"use client";
// OWNER: Person 1. App shell: auth guard + sidebar (links from lib/nav.ts). Do not edit without asking P1.
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { LogOut } from "lucide-react";
import { Badge, Spinner } from "@/components/ui";
import { isMock } from "@/lib/data-mode";
import { NAV_ITEMS } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { useSession } from "@/modules/auth/useSession";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, signOut } = useSession();

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-slate-200 bg-white p-4 md:flex">
        <Link href="/dashboard" className="mb-6 text-xl font-bold text-indigo-700">
          SIMS
        </Link>
        <nav className="flex-1 space-y-1">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium",
                  active ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-100",
                )}
              >
                <Icon size={18} />
                {label}
              </Link>
            );
          })}
        </nav>
        <Link href="/blogs" className="mb-3 px-3 text-sm text-slate-500 hover:text-slate-800">
          Blogs &amp; resources
        </Link>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-3">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <span className="font-medium text-slate-900">{user.full_name || user.email}</span>
            {isMock && <Badge tone="amber">Demo data</Badge>}
          </div>
          <button
            onClick={async () => {
              await signOut();
              router.replace("/login");
            }}
            className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900"
          >
            <LogOut size={16} /> Log out
          </button>
        </header>
        <nav className="flex gap-1 overflow-x-auto border-b border-slate-200 bg-white px-2 py-2 md:hidden">
          {NAV_ITEMS.map(({ href, label }) => (
            <Link key={href} href={href} className="whitespace-nowrap rounded-md px-3 py-1 text-sm text-slate-600 hover:bg-slate-100">
              {label}
            </Link>
          ))}
        </nav>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
