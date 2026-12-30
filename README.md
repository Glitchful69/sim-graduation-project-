# SIMS — Scholarships & Internships Management System

SIMS is a full-stack web application that helps university students discover scholarships and internships they actually qualify for, prepare application documents, and track deadlines and interviews in one place.

## Core Features

- **50 Curated Opportunities & Rule-Based Compatibility (`/compatibility`, `/compatibility/[id]`)**: Transparent eligibility checks across 50 real scholarships and internships. Every requirement is evaluated as `met`, `not_met`, or `unknown` (missing profile data never counts as rejection), producing three clear tiers (`Eligible`, `Needs more information`, `Not compatible`) with live deadline filtering (**All** / **Open Only** / **Past Deadline**) and bookmarking.
- **AI Compatibility Explanations (`/api/ai/explain`)**: Optional plain-language summary of an opportunity's rule checks with graceful rule-based template fallback; AI never alters eligibility tiers.
- **20 Student Guides & Spotlights (`/blogs`, `/blogs/[slug]`)**: Searchable, filterable library of 20 practical guides and opportunity spotlights with deep links directly to featured opportunities.
- **CV Builder (`/cv-builder`)**: Structured, text-only CV editor with one-click profile import, live preview, unsaved-change tracking, package saving, and client-side PDF export.
- **Application Workspace & PDF Processing (`/workspace`, `/api/pdf/extract`)**: Group CVs, motivation letters, and uploaded text-based PDFs into opportunity-linked application packages with automated required-document checklists.
- **AI Document Review (`/ai-review`, `/api/ai/review`)**: Read-only feedback on CVs and motivation letters highlighting essential changes, strengths, and missing information after explicit user consent and PII scrubbing.
- **Letter Assistant (`/letter-assistant`)**: Guided 9-question motivation letter builder (6 general + 3 field-specific questions) with editing, package saving, and PDF export.
- **Specialized Motivation Letter (`/tailored-letter`, `/api/ai/letter`)**: Opportunity-tailored motivation letter generator that combines any selected opportunity's requirements with auto-filled student profile details, selectable tone, editable side-by-side output, and clean `[bracketed placeholders]` for missing facts.
- **Application Tracker & Reminders (`/tracker`, `/dashboard`)**: 8-stage status workflow with timestamped status history, submission confirmation, notes, interactive month calendar, and 7-day in-app reminders for upcoming deadlines and interviews.

## Tech Stack

- **Framework**: Next.js 15 (App Router, Turbopack), React 19, TypeScript
- **Styling & UI**: Tailwind CSS v4, `lucide-react`, `react-day-picker`, `react-markdown`
- **Backend & Storage**: Supabase (Auth, PostgreSQL with RLS, Storage)
- **AI**: Google Gemini API (`@google/genai`)
- **Validation & Documents**: `zod`, `jspdf`, `unpdf`, `date-fns`

## Architecture Summary

- **App Router Groups**:
  - `src/app/(public)/` — Public landing page (`/`), blogs (`/blogs`, `/blogs/[slug]`), and legal pages (`/privacy`, `/terms`) wrapped in `PublicShell`.
  - `src/app/(auth)/` — Login (`/login`) and registration (`/register`) pages.
  - `src/app/(app)/` — Authenticated student workspace (`/dashboard`, `/profile`, `/compatibility`, `/workspace`, `/cv-builder`, `/letter-assistant`, `/tailored-letter`, `/ai-review`, `/tracker`) with sidebar/mobile navigation and session guard.
  - `src/app/not-found.tsx` & `src/app/error.tsx` — Branded 404 and runtime error boundaries.
- **Dual-Mode Data Layer (`src/repos/`)**: Switch cleanly between `NEXT_PUBLIC_DATA_MODE=mock` (in-repo seed data + `localStorage`, zero external setup) and `NEXT_PUBLIC_DATA_MODE=live` (Supabase PostgreSQL + Storage).
- **Server API Routes**:
  - `/api/ai/explain`, `/api/ai/letter`, `/api/ai/review` — Authenticated, Zod-validated AI endpoints with per-feature daily quotas and structured `geminiErrorResponse` handling (`429`, `502`, `503`, `504`).
  - `/api/pdf/extract` — Server-side text extraction and validation for uploaded text-based PDFs (size, MIME/magic-byte, scan detection, and timeout guards).
- **Row Level Security (`schema.sql`)**: Per-user RLS policies enforce tenant isolation across profiles, packages, documents, saved items, tracked applications, and events. The `ai_usage` table uses read/insert-only policies so daily AI quotas cannot be modified or cleared from the client.

## Local Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

- **Mock Mode (fastest for local evaluation — no API keys required)**:
  Keep `NEXT_PUBLIC_DATA_MODE=mock` and `AI_MODE=mock` in `.env.local`. Use **Continue as demo student** on `/login` to explore with seeded sample data and simulated AI responses.

- **Live Mode (Supabase + Google Gemini)**:
  1. Create a Supabase project, run `schema.sql` in the SQL Editor, and create the private storage bucket for uploaded PDFs as defined in `schema.sql`.
  2. Generate the SQL seed file for the 50 opportunities and 20 blog articles, then run it in Supabase:
     ```bash
     node scripts/gen-seed-sql.mjs
     ```
     *(Or run `npm run seed:sql`.)*
  3. Update `.env.local` with your own credentials (never commit `.env.local`):
     - `NEXT_PUBLIC_DATA_MODE=live`
     - `AI_MODE=live`
     - `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
     - `GEMINI_API_KEY` and `GEMINI_MODEL=gemini-3.5-flash-lite`

### 3. Run & verify

```bash
npm run dev        # Start local dev server at http://localhost:3000
npm run typecheck  # Run TypeScript check (tsc --noEmit)
npm run build      # Create optimized production build
npm run start      # Serve production build
```

## Team

Built as a university graduation project by:

- **Mohammed Ishnaybu** — Developer (Compatibility check, Letter Assistant, AI Review, Landing page redesign)
- **Abdurrahman Bereket** — Developer (Profile, Dashboard, Blog pages, Tracker database integration)
- **Abdullah Bereket** — Developer (My Applications workspace, CV Builder, Application Tracker)
- **Anas Hlal** — Developer (Supabase integration, AI & PDF reliability, code review & integration)
