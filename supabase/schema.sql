-- AudioVerse BR
-- Execute este schema somente em um projeto Supabase novo e exclusivo.
-- Nao rode em projetos Supabase existentes.

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  author text,
  description text,
  language text not null default 'pt-BR',
  cover_url text,
  theme text not null default 'book-teal',
  status text not null default 'imported',
  source_type text,
  external_id text,
  source_url text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists books_owner_source_external_id_idx
  on public.books (owner_id, source_type, external_id)
  where source_type is not null and external_id is not null;

create table if not exists public.book_files (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  file_type text not null,
  storage_path text not null,
  mime_type text,
  size_bytes bigint,
  extracted_text_path text,
  created_at timestamptz not null default now()
);

create table if not exists public.reading_progress (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  mode text not null default 'text',
  chapter_index integer not null default 0,
  position_seconds numeric not null default 0,
  progress_percent numeric not null default 0,
  updated_at timestamptz not null default now(),
  unique (book_id, owner_id, mode)
);

create table if not exists public.voice_profiles (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  engine text not null,
  language text not null default 'pt-BR',
  reference_audio_path text,
  reference_text text,
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.voice_jobs (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  engine text not null default 'piper',
  voice_id uuid references public.voice_profiles(id) on delete set null,
  language text not null default 'pt-BR',
  status text not null default 'queued',
  progress numeric not null default 0,
  audio_url text,
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.voice_job_segments (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.voice_jobs(id) on delete cascade,
  segment_index integer not null,
  chapter_index integer not null default 0,
  text text not null,
  status text not null default 'queued',
  audio_path text,
  duration_seconds numeric,
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (job_id, segment_index)
);

alter table public.profiles enable row level security;
alter table public.books enable row level security;
alter table public.book_files enable row level security;
alter table public.reading_progress enable row level security;
alter table public.voice_profiles enable row level security;
alter table public.voice_jobs enable row level security;
alter table public.voice_job_segments enable row level security;

create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

create policy "books_owner_all" on public.books
  for all using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "book_files_owner_all" on public.book_files
  for all using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "reading_progress_owner_all" on public.reading_progress
  for all using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "voice_profiles_owner_all" on public.voice_profiles
  for all using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "voice_jobs_owner_all" on public.voice_jobs
  for all using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "voice_job_segments_via_job_owner" on public.voice_job_segments
  for all using (
    exists (
      select 1 from public.voice_jobs
      where voice_jobs.id = voice_job_segments.job_id
      and voice_jobs.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.voice_jobs
      where voice_jobs.id = voice_job_segments.job_id
      and voice_jobs.owner_id = auth.uid()
    )
  );

insert into storage.buckets (id, name, public)
values
  ('book-sources', 'book-sources', false),
  ('book-text', 'book-text', false),
  ('book-audio', 'book-audio', false),
  ('voice-references', 'voice-references', false)
on conflict (id) do nothing;

create policy "book_sources_owner_objects" on storage.objects
  for all using (
    bucket_id = 'book-sources'
    and auth.uid()::text = (storage.foldername(name))[1]
  )
  with check (
    bucket_id = 'book-sources'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "book_text_owner_objects" on storage.objects
  for select using (
    bucket_id = 'book-text'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "book_audio_owner_objects" on storage.objects
  for select using (
    bucket_id = 'book-audio'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "voice_references_owner_objects" on storage.objects
  for all using (
    bucket_id = 'voice-references'
    and auth.uid()::text = (storage.foldername(name))[1]
  )
  with check (
    bucket_id = 'voice-references'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
