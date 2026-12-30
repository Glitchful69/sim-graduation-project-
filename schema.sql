-- =========================================================
-- SIMS Phase 1 schema (Supabase / PostgreSQL)
-- =========================================================
create extension if not exists "pgcrypto";

-- ---------- ENUMS (match src/lib/enums.ts exactly) ----------
create type education_level  as enum ('high_school','bachelor','master','phd');
create type target_level     as enum ('bachelor','master','phd');
create type field_of_study   as enum ('computer_science','engineering','business','medicine',
                                      'natural_sciences','social_sciences_humanities','general');
create type opportunity_type as enum ('scholarship','internship');
create type doc_type         as enum ('cv','motivation_letter','transcript','recommendation_letter',
                                      'passport','language_certificate','other');
create type doc_source       as enum ('uploaded','generated');
create type tracker_status   as enum ('preparing','submitted','under_review','interview',
                                      'accepted','rejected','waitlisted','withdrawn');
create type event_type       as enum ('interview','follow_up');

-- ---------- PROFILES ----------
-- Columns are nullable in the DB (the row is auto-created at signup);
-- the UI enforces the 5 required fields and computes completeness.
create table profiles (
  id                  uuid primary key references auth.users(id) on delete cascade,
  full_name           text,
  email               text,
  nationality         text,
  current_level       education_level,
  target_level        target_level,
  intended_field      field_of_study,
  grade_avg           numeric(6,2),
  grade_scale         numeric(6,2),            -- e.g. 4.0, 5.0, 10, 20, 100
  languages           jsonb not null default '[]',   -- [{language,cefr,test?,score?}]
  skills              text[] not null default '{}',
  experiences         jsonb not null default '[]',   -- [{type,title,organization,start_date,end_date,description}]
  career_objective    text,
  preferred_countries text[] not null default '{}',
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  constraint grade_scale_pos check (grade_scale is null or grade_scale > 0),
  constraint grade_le_scale  check (grade_avg is null or grade_scale is null or grade_avg <= grade_scale)
);

create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name',''));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

-- ---------- OPPORTUNITIES (public read, team inserts via SQL/seed) ----------
create table opportunities (
  id                       uuid primary key default gen_random_uuid(),
  type                     opportunity_type not null,
  title                    text not null,
  organization             text not null,
  academic_level           target_level not null,   -- level the opportunity is for (checked vs student's target_level)
  field                    field_of_study not null,
  deadline                 date not null,
  mandatory_requirements   jsonb not null default '[]',
  -- shapes: {"kind":"min_grade","value":3.0,"scale":4.0}
  --         {"kind":"language","language":"English","min_cefr":"B2"}
  --         {"kind":"nationality","allowed":["Egypt","Jordan"]}
  --         {"kind":"current_level","allowed":["bachelor"]}
  required_documents       text[] not null default '{}',   -- values of doc_type enum
  preferred_qualifications jsonb not null default '[]',    -- stored only, not used in Phase 1
  official_url             text not null,
  created_at               timestamptz not null default now()
);
create index on opportunities (deadline);

-- ---------- SAVED OPPORTUNITIES (bookmark join) ----------
create table saved_opportunities (
  user_id        uuid not null references profiles(id) on delete cascade,
  opportunity_id uuid not null references opportunities(id) on delete cascade,
  created_at     timestamptz not null default now(),
  primary key (user_id, opportunity_id)
);

-- ---------- APPLICATION PACKAGES & DOCUMENTS ----------
create table application_packages (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references profiles(id) on delete cascade,
  name           text not null,
  opportunity_id uuid references opportunities(id) on delete set null,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index on application_packages (user_id);

create table documents (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references profiles(id) on delete cascade,
  package_id     uuid references application_packages(id) on delete cascade, -- null = saved in workspace, not yet in a package
  doc_type       doc_type not null,
  source         doc_source not null,
  title          text not null,
  -- uploaded PDFs:
  storage_path   text,                 -- '<user_id>/<uuid>.pdf' in bucket 'documents'
  file_size      integer,
  extracted_text text,                 -- from /api/pdf/extract; used by AI review
  -- generated CVs / letters:
  content        jsonb,                -- CV: {personal, education[], experience[], skills[], languages[],
                                       --      additional:[{type:'certificate'|'achievement'|'reference'|'other',
                                       --                   title,date?,description, name?,role?,organization?}]}
                                       -- Letter: {field, answers:{q1..q9}, text}
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  constraint uploaded_has_file   check (source <> 'uploaded'  or storage_path is not null),
  constraint generated_has_body  check (source <> 'generated' or content is not null),
  constraint generated_types     check (source <> 'generated' or doc_type in ('cv','motivation_letter')),
  constraint pdf_size_limit      check (file_size is null or file_size <= 5242880)
);
create index on documents (user_id);
create index on documents (package_id);

-- ---------- TRACKER ----------
create table tracked_applications (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references profiles(id) on delete cascade,
  opportunity_id uuid references opportunities(id) on delete set null,
  package_id     uuid references application_packages(id) on delete set null,
  title          text not null,
  organization   text not null,
  status         tracker_status not null default 'preparing',
  status_history jsonb not null default '[]',   -- [{status, changed_at}] auto-appended by trigger
  deadline       date,
  notes          text,
  submitted_at   timestamptz,                   -- set only on manual "confirm submission"
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index on tracked_applications (user_id, status);

create or replace function log_status_change() returns trigger language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    new.status_history := jsonb_build_array(jsonb_build_object('status', new.status, 'changed_at', now()));
  elsif new.status is distinct from old.status then
    new.status_history := old.status_history || jsonb_build_object('status', new.status, 'changed_at', now());
  end if;
  new.updated_at := now();
  return new;
end $$;
create trigger trg_status_history before insert or update on tracked_applications
  for each row execute function log_status_change();

create table application_events (
  id             uuid primary key default gen_random_uuid(),
  application_id uuid not null references tracked_applications(id) on delete cascade,
  user_id        uuid not null references profiles(id) on delete cascade,
  type           event_type not null,
  event_at       timestamptz not null,
  note           text,
  created_at     timestamptz not null default now()
);
create index on application_events (user_id, event_at);

-- ---------- BLOGS (public read; team inserts directly) ----------
create table blogs (
  id             uuid primary key default gen_random_uuid(),
  slug           text unique not null,
  title          text not null,
  cover_image    text,                  -- URL or /public path
  category       text not null,
  author         text not null,
  published_at   date not null default current_date,
  content        text not null,         -- markdown; reading time computed in app
  sources        jsonb not null default '[]',   -- [{label,url}]
  opportunity_id uuid references opportunities(id) on delete set null,
  created_at     timestamptz not null default now()
);

-- ---------- AI DAILY LIMIT (tiny helper for the "daily limit" safeguard) ----------
create table ai_usage (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references profiles(id) on delete cascade,
  kind       text not null check (kind in ('review','explain','letter')),
  created_at timestamptz not null default now()
);
create index on ai_usage (user_id, created_at);

-- =========================================================
-- ROW LEVEL SECURITY
-- =========================================================
alter table profiles              enable row level security;
alter table opportunities         enable row level security;
alter table saved_opportunities   enable row level security;
alter table application_packages  enable row level security;
alter table documents             enable row level security;
alter table tracked_applications  enable row level security;
alter table application_events    enable row level security;
alter table blogs                 enable row level security;
alter table ai_usage              enable row level security;

create policy "own profile"  on profiles for all using (id = auth.uid()) with check (id = auth.uid());
create policy "read opportunities" on opportunities for select using (true);
create policy "read blogs"         on blogs         for select using (true);
create policy "own saved"    on saved_opportunities  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own packages" on application_packages for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own documents" on documents           for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own tracked"  on tracked_applications for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own events"   on application_events   for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own ai usage read"   on ai_usage      for select using (user_id = auth.uid());
create policy "own ai usage insert" on ai_usage      for insert with check (user_id = auth.uid());

-- =========================================================
-- STORAGE: private bucket, PDF only, 5 MB, folder = user id
-- =========================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('documents', 'documents', false, 5242880, array['application/pdf'])
on conflict (id) do nothing;

create policy "own files read"   on storage.objects for select
  using (bucket_id = 'documents' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own files insert" on storage.objects for insert
  with check (bucket_id = 'documents' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own files delete" on storage.objects for delete
  using (bucket_id = 'documents' and (storage.foldername(name))[1] = auth.uid()::text);
