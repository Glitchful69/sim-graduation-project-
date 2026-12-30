"use client";
// OWNER: P2. Public landing page: hero, how it works, feature highlights, recent guides, final CTA.

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Compass,
  FileText,
  FolderOpen,
  PenLine,
  Scale,
  ShieldCheck,
  Sparkles,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { Badge, Button, Card, EmptyState, Spinner } from "@/components/ui";
import { TIER_LABELS } from "@/lib/enums";
import { BlogCard } from "@/modules/blogs/BlogCard";
import { listBlogs } from "@/repos/blogs";
import type { Blog } from "@/types";

const CTA_BASE =
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-5 py-2.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2";
const CTA_PRIMARY = `${CTA_BASE} bg-indigo-600 text-white shadow-sm hover:bg-indigo-700`;
const CTA_SECONDARY = `${CTA_BASE} border border-slate-300 bg-white text-slate-800 hover:bg-slate-50`;

const VALUE_POINTS = [
  "Rule-based eligibility, no guesswork",
  "CVs and motivation letters in one workspace",
  "Deadline and interview reminders 7 days ahead",
];

const STEPS: { number: string; title: string; description: string; icon: LucideIcon }[] = [
  {
    number: "01.",
    title: "Complete your student profile",
    description:
      "Enter your nationality, current degree, target level, intended field, grades, and languages once.",
    icon: UserRound,
  },
  {
    number: "02.",
    title: "Verify rule-based compatibility",
    description:
      "See which active scholarships and internships you are eligible for, which need more information, and why.",
    icon: Compass,
  },
  {
    number: "03.",
    title: "Build CVs, letters, and packages",
    description:
      "Upload PDFs or draft a clean CV and motivation letter in SIMS, then group them into application packages.",
    icon: FileText,
  },
  {
    number: "04.",
    title: "Track statuses and deadlines",
    description:
      "Follow every application from Preparing to Accepted with a calendar of deadlines and interviews.",
    icon: CalendarCheck,
  },
];

const FEATURES: { title: string; description: string; icon: LucideIcon }[] = [
  {
    title: "Compatibility check",
    description: "Every requirement is marked met, not met, or unknown, so you always know why.",
    icon: Compass,
  },
  {
    title: "CV Builder",
    description: "One clean template, imported from your profile and exported to PDF.",
    icon: FileText,
  },
  {
    title: "Letter Assistant",
    description: "Answer guided questions tailored to your field and get an editable motivation letter.",
    icon: PenLine,
  },
  {
    title: "AI Review",
    description: "Essential changes and strengths for your CV or motivation letter, with no invented details.",
    icon: Sparkles,
  },
  {
    title: "My Applications",
    description: "Keep CVs, letters, and PDF documents together in one package per opportunity.",
    icon: FolderOpen,
  },
  {
    title: "Tracker & calendar",
    description: "Status history, notes, interview events, and in-app reminders for what's due soon.",
    icon: CalendarCheck,
  },
];

const ABOUT_STATS = [
  { value: "3", label: "clear eligibility results" },
  { value: "8", label: "application stages tracked" },
  { value: "7 days", label: "reminder window" },
  { value: "Free", label: "for every student" },
];

const PRINCIPLES: { title: string; description: string; icon: LucideIcon }[] = [
  {
    title: "Transparent rules",
    description:
      "Eligibility comes from each opportunity's published requirements. Missing information is marked as unknown, never as a rejection.",
    icon: Scale,
  },
  {
    title: "AI that explains, not decides",
    description:
      "AI only explains your results and reviews your CV or letter. It never changes your eligibility and never invents experience.",
    icon: Sparkles,
  },
  {
    title: "Your data stays minimal",
    description:
      "Only what a review needs is sent to the AI, after you agree. No paid services, no payment details, no ads.",
    icon: ShieldCheck,
  },
];

type TeamMember = {
  name: string;
  role: string;
  contribution: string;
  photo: string;
  github?: string;
  linkedin?: string;
};

const TEAM: TeamMember[] = [
  {
    name: "Mohammed Ishnaybu",
    role: "Developer",
    contribution:
      "Built the compatibility check, the letter assistant and AI review, and redesigned the landing page.",
    photo: "/team/mohammed-ishnaybu.jpg",
    github: "https://github.com/Alhoony",
    linkedin: "https://www.linkedin.com/in/mohammed-ishnaybu-189975298/",
  },
  {
    name: "Abdurrahman Bereket",
    role: "Developer",
    contribution: "Built the profile, dashboard and blog pages, and connected the tracker to the database.",
    photo: "/team/abdurrahman-bereket.jpg",
    github: "https://github.com/Abdurrahman-Barakat",
    linkedin: "https://www.linkedin.com/in/abdurrahman-bereket-b76859250/",
  },
  {
    name: "Abdullah Bereket",
    role: "Developer",
    contribution: "Built My Applications, the CV builder and the application tracker.",
    photo: "/team/abdullah-bereket.jpg",
    github: "https://github.com/AbdullahBereket",
    linkedin: "https://www.linkedin.com/in/abdullah-bereket-971bba269/",
  },
  {
    name: "Anas Hlal",
    role: "Developer",
    contribution:
      "Connected the app to the database, made the AI and PDF features more reliable, and reviewed and merged the team's work.",
    photo: "/team/anas-hlal.jpg",
    github: "https://github.com/Glitchful69",
  },
];

function GithubIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.53-1.33-1.29-1.69-1.29-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a10.9 10.9 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
}

function LinkedinIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}

const SOCIAL_LINK =
  "inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500";

const TIER_PREVIEW = [
  { tier: "eligible", tone: "green" },
  { tier: "needs_info", tone: "amber" },
  { tier: "not_compatible", tone: "red" },
] as const;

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
      <section id="home" className="scroll-mt-24 border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:items-center lg:gap-10">
          <div className="lg:col-span-6">
            <Badge tone="blue" className="px-3 py-1 leading-snug font-semibold">
              Scholarships &amp; Internships Management System
            </Badge>
            <h1 className="mt-5 text-4xl font-bold tracking-tight text-balance text-slate-900 sm:text-5xl">
              Apply to scholarships and internships you actually qualify for.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              SIMS checks your academic profile against each programme&apos;s rules, organizes your CV and
              motivation letters into packages, and keeps every deadline and interview in one place.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/register" className={CTA_PRIMARY}>
                Create free account
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link href="/login" className={CTA_SECONDARY}>
                Log in
              </Link>
            </div>

            <ul className="mt-8 space-y-2.5">
              {VALUE_POINTS.map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircle2 size={18} className="mt-px shrink-0 text-emerald-600" aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6">
            <div className="relative">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm lg:aspect-auto lg:min-h-[440px]">
                <Image
                  src="/images/hero-campus.jpg"
                  alt="Students studying in a sunlit university library"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 560px"
                  className="object-cover"
                />
              </div>

              <div
                aria-hidden="true"
                className="absolute bottom-4 left-4 hidden rounded-xl border border-slate-200 bg-white/95 p-4 shadow-lg backdrop-blur sm:block"
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Transparent eligibility
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {TIER_PREVIEW.map(({ tier, tone }) => (
                    <Badge key={tier} tone={tone}>
                      {TIER_LABELS[tier]}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About us */}
      <section id="about" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-14 sm:px-6 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="text-sm font-semibold text-indigo-700">About us</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-balance text-slate-900 sm:text-3xl">
              Built by students, for students chasing their next opportunity
            </h2>
            <div className="mt-4 space-y-4 text-base leading-relaxed text-slate-600">
              <p>
                SIMS started as a university graduation project by a team of four students. We kept running into
                the same problem: scholarship and internship requirements are scattered across dozens of websites,
                every programme words them differently, and it&apos;s easy to spend hours on an application you were
                never eligible for.
              </p>
              <p>
                Our goal is simple: show you clearly which opportunities match your profile, help you prepare
                strong documents, and make sure no deadline slips by.
              </p>
            </div>
          </div>

          <ul className="grid grid-cols-2 gap-4 lg:col-span-5">
            {ABOUT_STATS.map(({ value, label }) => (
              <li key={label}>
                <Card className="h-full p-5">
                  <p className="text-2xl font-bold tracking-tight text-indigo-700 sm:text-3xl">{value}</p>
                  <p className="mt-1 text-sm text-slate-600">{label}</p>
                </Card>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {PRINCIPLES.map(({ title, description, icon: Icon }) => (
            <div key={title} className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-6">
              <Icon size={20} className="text-indigo-700" aria-hidden="true" />
              <h3 className="mt-3 text-base font-semibold text-slate-900">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
            </div>
          ))}
        </div>

        <div className="mt-14">
          <h3 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">Meet the team</h3>
          <p className="mt-2 text-base text-slate-600">The four students who designed and built SIMS.</p>

          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {TEAM.map(({ name, role, contribution, photo, github, linkedin }) => (
              <li key={name}>
                <Card className="flex h-full flex-col items-center p-6 text-center">
                  <div className="relative h-24 w-24 overflow-hidden rounded-full border border-slate-200 bg-slate-100">
                    <Image src={photo} alt={`Photo of ${name}`} fill sizes="96px" className="object-cover" />
                  </div>
                  <h4 className="mt-4 text-base font-semibold text-slate-900">{name}</h4>
                  <p className="text-sm font-medium text-indigo-700">{role}</p>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">{contribution}</p>
                  {(github || linkedin) && (
                    <div className="mt-4 flex items-center gap-1">
                      {github && (
                        <a
                          href={github}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${name} on GitHub`}
                          className={SOCIAL_LINK}
                        >
                          <GithubIcon />
                        </a>
                      )}
                      {linkedin && (
                        <a
                          href={linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${name} on LinkedIn`}
                          className={SOCIAL_LINK}
                        >
                          <LinkedinIcon />
                        </a>
                      )}
                    </div>
                  )}
                </Card>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="scroll-mt-24 border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-indigo-700">Services</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-balance text-slate-900 sm:text-3xl">
                Everything you need for an application, in one place
              </h2>
              <p className="mt-3 text-base text-slate-600">
                No more spreadsheets, scattered PDFs, or missed deadlines.
              </p>
            </div>
            <Link
              href="/register"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md text-sm font-medium text-indigo-700 hover:text-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
            >
              Get started free <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ title, description, icon: Icon }) => (
              <Card key={title} className="flex gap-4 p-6 transition hover:border-indigo-200 hover:shadow-md">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white">
                  <Icon size={18} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-base font-semibold text-slate-900">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{description}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-14 sm:px-6 sm:py-20">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-indigo-700">How it works</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-balance text-slate-900 sm:text-3xl">
            How SIMS works from profile to submission
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Four structured steps that keep eligibility transparent and your documents ready.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ number, title, description, icon: Icon }) => (
            <Card key={number} className="flex flex-col p-6">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-semibold tabular-nums text-indigo-700">{number}</span>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
                  <Icon size={18} aria-hidden="true" />
                </span>
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Recent 3 blogs */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-indigo-700">Guides</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Application guides &amp; articles
              </h2>
              <p className="mt-3 text-base text-slate-600">
                Practical advice on eligibility, academic CVs, motivation letters, and interviews.
              </p>
            </div>
            <Link
              href="/blogs"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md text-sm font-medium text-indigo-700 hover:text-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
            >
              Browse all guides <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
  
          <div className="mt-10">
            {loading ? (
              <div className="flex min-h-[20vh] items-center justify-center">
                <Spinner />
              </div>
            ) : error ? (
              <Card className="space-y-3 border-red-200 bg-red-50">
                <div className="flex items-center gap-2 text-red-800">
                  <AlertCircle size={18} aria-hidden="true" />
                  <h3 className="font-semibold">Unable to load recent articles</h3>
                </div>
                <p className="text-sm text-red-700">{error}</p>
                <Button type="button" variant="secondary" onClick={() => void loadBlogs()}>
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
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-slate-900 text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-14 sm:px-6 sm:py-16 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl space-y-3">
            <h2 className="text-2xl font-bold tracking-tight text-balance sm:text-3xl">
              Start organizing your next scholarship or internship application
            </h2>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Create an account to build your academic profile, or log in to pick up your saved packages and
              deadlines.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/register" className={`${CTA_BASE} bg-indigo-500 text-white hover:bg-indigo-400 focus-visible:ring-offset-slate-900`}>
              Register now
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link
              href="/login"
              className={`${CTA_BASE} border border-slate-600 text-white hover:bg-slate-800 focus-visible:ring-offset-slate-900`}
            >
              Log in
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
