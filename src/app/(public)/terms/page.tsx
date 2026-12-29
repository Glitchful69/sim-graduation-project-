// OWNER: P2. Public Terms of Use page (rendered inside PublicShell via (public)/layout.tsx).
import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/ui";

export const metadata: Metadata = {
  title: "Terms of Use · SIMS",
  description: "Terms of use for SIMS, including informational eligibility checks and manual external submission.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-12 sm:px-6">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">Legal</p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Terms of Use</h1>
        <p className="text-sm text-slate-600">
          By creating an account or using SIMS (Scholarships &amp; Internships Management System), you agree to the
          terms below.
        </p>
      </div>

      <Card className="space-y-6 p-6 sm:p-8">
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-slate-900">1. Academic Project Purpose</h2>
          <p className="text-sm leading-relaxed text-slate-700">
            SIMS is an academic graduation project built to help students organize scholarship and internship
            applications. The platform is provided &ldquo;as is&rdquo; for educational and personal planning use without
            warranties of availability or completeness.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-slate-900">2. Informational Eligibility Results</h2>
          <p className="text-sm leading-relaxed text-slate-700">
            Compatibility tiers (Eligible, Needs more information, Not Compatible) are computed from fixed rules using
            the profile details you enter and the criteria recorded in SIMS. They are informational guidance only.
            Opportunity rules and deadlines can change, so you must always verify official requirements directly on the
            provider&apos;s website.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-slate-900">3. No Guaranteed Acceptance</h2>
          <p className="text-sm leading-relaxed text-slate-700">
            Meeting listed eligibility criteria or receiving positive AI feedback does not guarantee admission,
            interviews, scholarships, internships, or funding. SIMS does not predict acceptance chances or act on behalf
            of any scholarship or internship organization.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-slate-900">4. Manual External Submission Only</h2>
          <p className="text-sm leading-relaxed text-slate-700">
            SIMS does not submit applications automatically. You are solely responsible for reviewing your documents,
            applying through each opportunity&apos;s official external portal before its deadline, and manually updating
            or confirming your submission status in the application tracker.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-slate-900">5. AI Assistance &amp; Student Responsibility</h2>
          <p className="text-sm leading-relaxed text-slate-700">
            AI features (Motivation Letter Assistant, AI Document Review, and Eligibility Explanations) are intended to
            assist your drafting and review. Although the AI is instructed never to fabricate facts and never to alter
            computed eligibility tiers, AI outputs can still contain mistakes. You are responsible for reviewing and
            verifying all content before using it in any real application.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-slate-900">6. Acceptable Use</h2>
          <p className="text-sm leading-relaxed text-slate-700">
            Use SIMS only for your own legitimate scholarship and internship preparation. Upload only lawful,
            text-based PDFs (up to 5 MB) that you are permitted to use, respect daily AI usage limits, and keep your
            login credentials secure.
          </p>
        </section>

        <div className="border-t border-slate-100 pt-4 text-sm text-slate-600">
          See also our{" "}
          <Link href="/privacy" className="font-medium text-indigo-600 hover:underline">
            Privacy Policy
          </Link>{" "}
          or return to{" "}
          <Link href="/" className="font-medium text-indigo-600 hover:underline">
            Home
          </Link>
          .
        </div>
      </Card>
    </div>
  );
}
