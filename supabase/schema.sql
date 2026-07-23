-- Art Vault Supabase Schema
-- Run this in your Supabase SQL editor

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Works table (one per cataloged art piece)
create table public.works (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null,
  work_id text unique not null, -- e.g., ART-2026-0001
  
  -- Title with provenance
  title text not null,
  title_source text check (title_source in ('embedded', 'user_confirmed', 'ai_suggested', 'unknown')) default 'unknown',
  title_confidence numeric(3,2),
  title_approved boolean default false,
  
  -- Status
  status text check (status in ('needs_review', 'cataloged', 'approved', 'published')) default 'needs_review',
  
  -- Descriptions
  description_short text,
  description_long text,
  
  -- Classification
  style_tags text[] default '{}',
  subject_tags text[] default '{}',
  dominant_colors text[] default '{}',
  alt_text text,
  orientation text check (orientation in ('portrait', 'landscape', 'square')),
  classification text check (classification in ('unique', 'exact_duplicate', 'near_duplicate', 'variant')) default 'unique',
  
  -- Print readiness
  print_status text check (print_status in ('print_ready', 'conditionally_ready', 'needs_master_file', 'not_recommended')),
  print_sizes text[] default '{}',
  print_warnings text[] default '{}',
  
  -- Provenance
  run_id text not null,
  
  -- Timestamps
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Assets table (files linked to works)
create table public.assets (
  id uuid primary key default uuid_generate_v4(),
  work_id uuid references public.works(id) on delete cascade not null,
  asset_id text unique not null, -- e.g., ART-2026-0001-A
  
  -- Role and identity
  role text check (role in ('master', 'alternate', 'detail', 'preview')) default 'master',
  filename text not null,
  sha256 text not null,
  perceptual_hash text,
  
  -- Paths
  source_path text not null,
  storage_path text not null,
  thumbnail_path text,
  
  -- Dimensions
  pixel_width integer not null,
  pixel_height integer not null,
  megapixels numeric(6,2) generated always as ((pixel_width * pixel_height)::numeric / 1000000) stored,
  
  -- File info
  mime_type text not null,
  file_size bigint not null,
  color_profile text,
  exif_capture_date timestamptz,
  
  created_at timestamptz default now()
);

-- Duplicate groups
create table public.duplicate_groups (
  id uuid primary key default uuid_generate_v4(),
  group_id text unique not null,
  classification text check (classification in ('exact_duplicate', 'near_duplicate', 'variant', 'related')),
  asset_ids text[] not null,
  canonical_asset_id text,
  confidence numeric(3,2),
  reason text,
  created_at timestamptz default now()
);

-- Approval log (audit trail)
create table public.approval_log (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete set null,
  work_id uuid references public.works(id) on delete cascade,
  action text not null,
  previous_state jsonb,
  new_state jsonb,
  reason text,
  run_id text,
  created_at timestamptz default now()
);

-- Indexes
create index idx_works_user_id on public.works(user_id);
create index idx_works_status on public.works(status);
create index idx_works_run_id on public.works(run_id);
create index idx_assets_work_id on public.assets(work_id);
create index idx_assets_sha256 on public.assets(sha256);

-- RLS Policies
alter table public.works enable row level security;
alter table public.assets enable row level security;
alter table public.duplicate_groups enable row level security;
alter table public.approval_log enable row level security;

-- Works: users can only see their own
create policy "Users can view own works" on public.works
  for select using (auth.uid() = user_id);

create policy "Users can insert own works" on public.works
  for insert with check (auth.uid() = user_id);

create policy "Users can update own works" on public.works
  for update using (auth.uid() = user_id);

create policy "Users can delete own works" on public.works
  for delete using (auth.uid() = user_id);

-- Assets: users can access assets of their works
create policy "Users can view assets of own works" on public.assets
  for select using (
    exists (
      select 1 from public.works
      where works.id = assets.work_id
      and works.user_id = auth.uid()
    )
  );

create policy "Users can insert assets to own works" on public.assets
  for insert with check (
    exists (
      select 1 from public.works
      where works.id = assets.work_id
      and works.user_id = auth.uid()
    )
  );

-- Storage buckets (run manually in Supabase dashboard)
-- 1. Create bucket: art-vault-originals (private)
-- 2. Create bucket: art-vault-thumbnails (public)
