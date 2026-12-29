// OWNER: P2. Public Privacy Policy page (rendered inside PublicShell via (public)/layout.tsx).
import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/ui";

export const metadata: Metadata = {
  title: "Privacy Policy · SIMS",
  description: "How SIMS handles student profiles, private documents, AI consent, and data deletion.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-12 sm:px-6">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">Legal</p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Privacy Policy</h1>
        <p className="text-sm text-slate-600">
          SIMS (Scholarships &amp; Internships Management System) is an academic graduation project. This page explains
          in plain language what information is stored and how it is used.
        </p>
      </div>

      <Card className="space-y-6 p-6 sm:p-8">
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-slate-900">1. Information You Provide</h2>
          <p className="text-sm leading-relaxed text-slate-700">
            When you create an account and use SIMS, we store the information you choose to enter: your name, e-mail
            address, nationality, current and target academic levels, intended field of study, grades, languages,
            skills, experiences, career objective, preferred countries, saved opportunities, application packages,
            documents, and tracker entries.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-slate-900">2. Private Student Documents</h2>
          <p className="text-sm leading-relaxed text-slate-700">
            All student profiles, packages, uploaded PDFs, generated CVs and motivation letters, and tracker records are
            private to your account. Database Row-Level Security (RLS) and private per-user file storage ensure that
            other students cannot view, download, or modify your files.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-slate-900">3. Text-Based PDFs Only (No OCR)</h2>
          <p className="text-sm leading-relaxed text-slate-700">
            Uploaded files must be unlocked, text-based PDFs (up to 5 MB). SIMS extracts selectable text directly on the
            server and does not run optical character recognition (OCR) on scanned or image-only PDFs. Unreadable,
            password-protected, or image-only PDFs are rejected.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-slate-900">4. Minimal Data Sent to AI (With Consent)</h2>
          <p className="text-sm leading-relaxed text-slate-700">
            Optional AI features are powered by Google Gemini and follow data minimization safeguards:
          </p>
          <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700">
            <li>
              <strong>AI Document Review:</strong> Runs only after you explicitly accept the consent notice and pick one
              CV or motivation letter. E-mail addresses and phone numbers are removed before sending (and generated CVs
              omit your name and contact fields), input is capped at 15,000 characters, and feedback is strictly
              read-only.
            </li>
            <li>
              <strong>Motivation Letter Assistant:</strong> Sends only the answers you enter into the assistant form so
              the AI can draft a plain-text letter without inventing facts.
            </li>
            <li>
              <strong>Eligibility Explanations:</strong> Sends only the opportunity details and rule-computed requirement
              statuses (Met, Not met, Needs more information)—never your raw grades, nationality, or personal profile
              values.
            </li>
            <li>
              <strong>No raw content logging:</strong> SIMS does not log raw student document text or API keys on the
              server, and enforces daily per-feature usage limits.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-slate-900">5. Account &amp; Data Deletion</h2>
          <p className="text-sm leading-relaxed text-slate-700">
            You can remove uploaded or generated documents and tracker events directly inside the application at any
            time. Account deletion removes your profile, saved opportunities, application packages, stored documents,
            tracked applications, and events via cascading deletion. If you would like your account and all associated
            data removed, contact the SIMS project team through your institution&apos;s project channel.
          </p>
        </section>

        <div className="border-t border-slate-100 pt-4 text-sm text-slate-600">
          See also our{" "}
          <Link href="/terms" className="font-medium text-indigo-600 hover:underline">
            Terms of Use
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
