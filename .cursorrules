# SIMS: Scholarships & Internships Management System (Phase 1 MVP)

Graduation project, deadline 2026-12-31. 4 developers + AI assistants.
**Read this whole file before writing code. If a feature is not listed here, DO NOT BUILD IT.**

## Stack (free tier only, no paid services, no credit cards)
Next.js 15 App Router (TypeScript) · Tailwind CSS · Supabase (Auth, Postgres, Storage) · Vercel · Gemini API (`@google/genai`, model from `GEMINI_MODEL`) ·
jsPDF (client PDF export) · react-day-picker (month calendar) · unpdf (server PDF text extraction) · react-markdown · zod.
Do NOT add other dependencies without asking the team. No UI kits except Tailwind + lucide-react.

## Two switches (never hardcode)
- `NEXT_PUBLIC_DATA_MODE=mock|live`: repositories pick `mock.ts` (seed data, localStorage) or `supabase.ts`.
- `AI_MODE=mock|live`: `/api/ai/*` routes return canned responses or call Gemini.

## Golden rules
1. **Components NEVER import `@supabase/*` or `@google/genai`.** They call repositories (`@/repos/<name>`) or `/api/*`.
2. Every repo folder has `index.ts` (interface + exported functions that choose mock/live), `mock.ts`, `supabase.ts`. Both implementations must return identical shapes.
3. **Only edit files in your owned folders** (see Ownership). Need a change elsewhere? Ask the owner in chat. Do not edit.
4. Types come from `src/types/*`; enums from `src/lib/enums.ts`. Never retype a literal list (statuses, fields, tiers) inline.
5. All dates stored ISO. Deadlines are `date`; events are `timestamptz`.
6. Every list has a friendly empty state. Every async call has loading and error UI.
7. English UI only. Desktop-first, responsive.

## Folder structure & ownership
```
src/
  app/
    (public)/page.tsx                  P2 landing
    (public)/blogs/page.tsx            P2
    (public)/blogs/[slug]/page.tsx     P2
    (auth)/login, (auth)/register      P1
    (app)/layout.tsx                   P1 (shell, sidebar, auth guard)
    (app)/dashboard/                   P2
    (app)/profile/                     P2
    (app)/compatibility/               P3 (includes saved/bookmark button)
    (app)/letter-assistant/            P3
    (app)/ai-review/                   P3
    (app)/workspace/                   P4 (My Applications: packages + uploads)
    (app)/cv-builder/                  P4
    (app)/tracker/                     P4 (list + calendar + events)
    api/ai/review, api/ai/explain, api/ai/letter   P3
    api/pdf/extract                    P4
  modules/
    auth/ P1 · landing/ blogs/ dashboard/ profile/ P2
    compatibility/ letter/ ai-review/ P3 · workspace/ cv-builder/ tracker/ P4
  repos/
    opportunities/ P1 · profile/ blogs/ P2 · saved/ P3 · packages/ tracker/ P4
  seed/
    opportunities.ts demo-user.ts P1 · blogs.ts profile-samples.ts P2
    documents.ts tracker.ts P4
  lib/        P1 only: supabase/client.ts, supabase/server.ts, data-mode.ts, gemini.ts,
              enums.ts, nav.ts, mock-store.ts, ai-limit.ts, utils.ts
  lib/p3/     P3: eligibility.ts, letter-questions.ts, prompts.ts
  lib/p4/     P4: pdf-export.ts, constants.ts (MAX_PDF_BYTES=5*1024*1024)
  types/      P1 only (db.ts, profile.ts, opportunity.ts, documents.ts, tracker.ts, blog.ts)
  components/ui/   P1 only shared primitives (Button, Card, Input, Select, Badge, EmptyState, Spinner)
```
Each person puts module-specific components inside their own `modules/<name>/`.

## Database (exact names: see `schema.sql`)
- **profiles**: id, full_name, email, nationality, current_level, target_level, intended_field, grade_avg, grade_scale, languages(JSONB `[{language,cefr,test?,score?}]`), skills(text[]), experiences(JSONB `[{type,title,organization,start_date,end_date,description}]`), career_objective, preferred_countries(text[]), created_at, updated_at
- **opportunities**: id, type, title, organization, academic_level, field, deadline, mandatory_requirements(JSONB), required_documents(text[] of doc_type), preferred_qualifications(JSONB, stored only), official_url, created_at
- **saved_opportunities**: user_id, opportunity_id, created_at
- **application_packages**: id, user_id, name, opportunity_id, created_at, updated_at
- **documents**: id, user_id, package_id(nullable), doc_type, source, title, storage_path, file_size, extracted_text, content(JSONB), created_at, updated_at
- **tracked_applications**: id, user_id, opportunity_id, package_id, title, organization, status, status_history(JSONB `[{status,changed_at}]`), deadline, notes, submitted_at, created_at, updated_at
- **application_events**: id, application_id, user_id, type, event_at, note, created_at
- **blogs**: id, slug, title, cover_image, category, author, published_at, content(markdown), sources(JSONB `[{label,url}]`), opportunity_id, created_at
- **ai_usage**: id, user_id, kind, created_at (daily limit only)

### `mandatory_requirements` item kinds
`{kind:"min_grade",value,scale}` · `{kind:"language",language,min_cefr}` · `{kind:"nationality",allowed:[...]}` · `{kind:"current_level",allowed:[...]}`
Academic level and field are separate columns checked against the student's `target_level` and `intended_field`.
Each requirement evaluates to `met | not_met | unknown`. Different grade scales that can't be compared, or a missing profile value, mean `unknown`, never `not_met`.

## Fixed enums (db value → label). Source: `src/lib/enums.ts`
- **education_level**: high_school "High school", bachelor "Bachelor's", master "Master's", phd "PhD"
- **target_level**: bachelor, master, phd (no high_school)
- **field_of_study** (the ONLY list, used in profile, letter and opportunities):
  computer_science "Computer Science", engineering "Engineering", business "Business", medicine "Medicine",
  natural_sciences "Natural Sciences", social_sciences_humanities "Social Sciences & Humanities", general "General / Other"
- **opportunity_type**: scholarship, internship
- **CEFR**: A1 A2 B1 B2 C1 C2
- **experience type** (stored lowercase): employment, internship, research, volunteering (labels: Employment, Internship, Research, Volunteering)
- **doc_type**: cv, motivation_letter, transcript, recommendation_letter, passport, language_certificate, other
- **CV additional entry type**: certificate, achievement, reference, other (reference = name, role, organization; others = title, optional date, description)
- **tracker_status (8)**: preparing "Preparing", submitted "Submitted", under_review "Under review", interview "Interview", accepted "Accepted", rejected "Rejected", waitlisted "Waitlisted", withdrawn "Withdrawn" (flow: Preparing → Submitted → Under review → Interview → Accepted / Rejected / Waitlisted / Withdrawn; new applications start at preparing)
- **event_type**: interview, follow_up
- **Compatibility tiers (3)**: `eligible` "Eligible" (all met) · `needs_info` "Needs more information" (none not_met, ≥1 unknown) · `not_compatible` "Not Compatible" (≥1 not_met)

## Module rules (Phase 1 only)
- **Dashboard** (read-only, no storage): welcome + completeness bar; 4 stat cards (saved, packages, tracked, submitted = `submitted_at` not null); top 3–5 Eligible opps by soonest deadline (or "complete your profile" prompt); items due ≤7 days (same selector as tracker reminders); quick links; last 5 activity items (tracker status changes + recently saved/created docs); empty states.
- **Profile**: required = nationality, current_level, target_level, intended_field, grade_avg+grade_scale. Everything else optional. Completeness indicator.
- **Workspace**: PDF only (friendly error otherwise), 5 MB max, scanned PDF rejected via "please upload a text-based PDF". Users may upload OR create CV/letter in SIMS; both end up in the same package. Uploaded letters not editable.
- **CV Builder**: text only, ONE template, profile import, multiple entries, preview+edit, PDF export, multiple saved CVs, save to workspace, empty sections omitted, one "Additional" section with typed entries.
- **Letter Assistant**: 6 general + 3 field-specific + 1 optional free-text = 9 questions; no country-specific questions; editable text; copy as plain text; PDF export only when saved to a package.
- **AI Review**: CV or motivation letter only, one document per review, read-only. Output: ≤5 essential changes, 2–3 strengths, missing information, or a clear "no essential changes" message. Safeguards: no fabrication, consent notice, minimal data sent, length cap, retry on error, daily limit (`AI_DAILY_LIMIT`). Other docs get NO AI review, only the rule-based required-documents check against `opportunities.required_documents`.
- **Compatibility Engine**: 3 tiers above; eligibility vs `target_level`; expired opportunities excluded automatically; default order tier then nearest deadline; filters = type, academic level, field, tier; sort = nearest deadline, newest; recompute on page open and after profile change; AI only EXPLAINS the computed result (template fallback); the AI never changes the tier. Saved = simple bookmark toggle.
- **Tracker**: 8 statuses, manual status updates, manual "confirm submission", deadline, plain-text notes, status history; Events (interview/follow_up, datetime, note); in-app reminders ≤7 days; month calendar via react-day-picker reading deadlines+events, plus date-sorted list; list view with status filter.
- **Blogs**: public; list, article page, category filter, keyword search, recent articles on landing; content added by team in seed/DB; reading time auto-calculated (words/200); related = same category; link to opportunity.

## 🚫 DO NOT BUILD (deferred or out of scope)
Weighted scoring / match percentage / "highest match" sort · 4th compatibility tier · eligibility override UI · Saved filter ·
extra opportunity filters (keyword, location, funding, compensation, industry, arrangement, deadline range, min score) ·
preferred industries / preferred academic fields · separate certificates list · profile photo · CV photo upload · multiple CV templates ·
OCR / scanned-PDF support · non-PDF uploads · AI review of anything except CV/letter · inline AI suggestions / auto-apply ·
country-specific letter questions · email/push notifications (in-app reminders only) · calendar drag-and-drop, recurring events, Google/Outlook sync ·
blog admin dashboard, tags, manual related articles, comments · social login · admin roles · payments · chat · mobile app · i18n · any paid service or card-required API.

## Definition of done per feature
Works in `mock` mode with seed data → then works in `live` mode with no component changes → empty/loading/error states → no edits outside your folders.
