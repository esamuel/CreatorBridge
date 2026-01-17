-- CreatorBridge (Phase 1) - Supabase schema
-- Apply this in Supabase SQL Editor.

-- Extensions
create extension if not exists "pgcrypto";
create extension if not exists "pg_trgm"; -- for fast text search

-- Enums
do $$ begin
  create type public.credit_ledger_event as enum ('purchase', 'spend', 'admin_adjustment');
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type public.influencer_platform as enum ('instagram', 'tiktok', 'youtube');
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type public.influencer_gender as enum ('male', 'female', 'other', 'unknown');
exception
  when duplicate_object then null;
end $$;

-- Workspaces
create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_id uuid not null references auth.users(id) on delete cascade,
  credits_balance integer not null default 0,
  created_at timestamptz not null default now()
);

-- Memberships (for future multi-user workspaces)
create table if not exists public.workspace_members (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member',
  created_at timestamptz not null default now(),
  unique (workspace_id, user_id)
);

create index if not exists workspace_members_user_id_idx on public.workspace_members(user_id);
create index if not exists workspace_members_workspace_id_idx on public.workspace_members(workspace_id);

-- Credit ledger
create table if not exists public.credit_ledger (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  event public.credit_ledger_event not null,
  amount integer not null,
  currency text not null default 'USD',
  provider text, -- e.g. 'paypal'
  provider_event_id text,
  pack_id text,
  note text,
  created_at timestamptz not null default now()
);

create index if not exists credit_ledger_workspace_id_idx on public.credit_ledger(workspace_id);
create index if not exists credit_ledger_created_at_idx on public.credit_ledger(created_at);

-- Keep balance in sync
create or replace function public.apply_credit_ledger_to_workspace_balance()
returns trigger
language plpgsql
security definer
as $$
begin
  update public.workspaces
  set credits_balance = credits_balance + new.amount
  where id = new.workspace_id;
  return new;
end;
$$;

drop trigger if exists trg_apply_credit_ledger on public.credit_ledger;
create trigger trg_apply_credit_ledger
after insert on public.credit_ledger
for each row execute function public.apply_credit_ledger_to_workspace_balance();

-- =============================================================================
-- INFLUENCERS TABLE (the core of the search feature)
-- =============================================================================

create table if not exists public.influencers (
  id uuid primary key default gen_random_uuid(),
  
  -- Basic info
  platform public.influencer_platform not null default 'instagram',
  username text not null,
  full_name text,
  avatar_url text,
  bio text,
  
  -- Metrics
  followers integer not null default 0,
  following integer not null default 0,
  posts_count integer not null default 0,
  engagement_rate numeric(5,2) default 0, -- e.g. 3.45 = 3.45%
  avg_likes integer default 0,
  avg_comments integer default 0,
  avg_reel_views integer default 0,
  avg_story_views integer default 0,
  
  -- Contact
  contact_email text,
  contact_phone text,
  website_url text,
  is_business_account boolean default false,
  is_verified boolean default false,
  
  -- Demographics
  gender public.influencer_gender default 'unknown',
  age_range text, -- e.g. '25-34'
  language text default 'en',
  
  -- Location
  country text,
  country_code text,
  city text,
  
  -- Categories / Niches (stored as JSONB array for flexibility)
  niches jsonb default '[]'::jsonb, -- e.g. ["fashion", "fitness", "travel"]
  hashtags jsonb default '[]'::jsonb, -- top hashtags they use
  
  -- Audience insights (JSONB for flexibility)
  audience_gender jsonb default '{}'::jsonb, -- e.g. {"male": 40, "female": 55, "other": 5}
  audience_age jsonb default '{}'::jsonb, -- e.g. {"18-24": 30, "25-34": 45, ...}
  audience_top_countries jsonb default '[]'::jsonb, -- e.g. [{"country": "US", "pct": 45}, ...]
  audience_interests jsonb default '[]'::jsonb, -- e.g. ["fashion", "beauty", "travel"]
  audience_credibility integer default 0, -- 0-100 score
  
  -- Brand collaboration
  has_brand_collabs boolean default false,
  brand_mentions jsonb default '[]'::jsonb, -- brands they've mentioned
  
  -- Activity
  last_posted_at timestamptz,
  profile_updated_at timestamptz default now(),
  
  -- Metadata
  external_id text, -- ID from data provider if any
  data_source text default 'seed', -- 'seed', 'api', 'csv_import', etc.
  created_at timestamptz not null default now(),
  
  -- Constraints
  unique (platform, username)
);

-- Indexes for fast search
create index if not exists influencers_platform_idx on public.influencers(platform);
create index if not exists influencers_username_idx on public.influencers(username);
create index if not exists influencers_username_trgm_idx on public.influencers using gin (username gin_trgm_ops);
create index if not exists influencers_full_name_trgm_idx on public.influencers using gin (full_name gin_trgm_ops);
create index if not exists influencers_bio_trgm_idx on public.influencers using gin (bio gin_trgm_ops);
create index if not exists influencers_followers_idx on public.influencers(followers);
create index if not exists influencers_engagement_rate_idx on public.influencers(engagement_rate);
create index if not exists influencers_country_code_idx on public.influencers(country_code);
create index if not exists influencers_niches_idx on public.influencers using gin (niches);
create index if not exists influencers_hashtags_idx on public.influencers using gin (hashtags);
create index if not exists influencers_contact_email_idx on public.influencers(contact_email) where contact_email is not null;
create index if not exists influencers_is_business_idx on public.influencers(is_business_account);
create index if not exists influencers_last_posted_idx on public.influencers(last_posted_at);

-- =============================================================================
-- DATA SOURCES + EXTERNAL PROFILES (provider scaffolding)
-- =============================================================================

create table if not exists public.data_sources (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  provider text not null, -- e.g. 'modash', 'hypeauditor', 'instagram_graph'
  name text not null, -- friendly label
  platform public.influencer_platform, -- optional when provider is platform-specific
  status text not null default 'active', -- 'active', 'paused', 'disabled'
  config jsonb not null default '{}'::jsonb, -- provider credentials/settings
  last_sync_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, provider, name)
);

create index if not exists data_sources_workspace_id_idx on public.data_sources(workspace_id);
create index if not exists data_sources_provider_idx on public.data_sources(provider);

create table if not exists public.influencer_external_profiles (
  id uuid primary key default gen_random_uuid(),
  influencer_id uuid not null references public.influencers(id) on delete cascade,
  source_id uuid references public.data_sources(id) on delete set null,
  platform public.influencer_platform not null,
  provider text not null, -- matches data_sources.provider
  external_id text not null,
  username text,
  profile_url text,
  raw_profile jsonb default '{}'::jsonb, -- full provider payload
  fetched_at timestamptz,
  created_at timestamptz not null default now(),
  unique (provider, external_id),
  unique (influencer_id, provider, platform)
);

create index if not exists influencer_external_profiles_influencer_id_idx on public.influencer_external_profiles(influencer_id);
create index if not exists influencer_external_profiles_provider_idx on public.influencer_external_profiles(provider);
create index if not exists influencer_external_profiles_platform_idx on public.influencer_external_profiles(platform);

create table if not exists public.influencer_fetch_jobs (
  id uuid primary key default gen_random_uuid(),
  source_id uuid not null references public.data_sources(id) on delete cascade,
  requested_by uuid references auth.users(id) on delete set null,
  status text not null default 'queued', -- 'queued', 'running', 'succeeded', 'failed'
  query jsonb default '{}'::jsonb, -- search params used for fetch
  stats jsonb default '{}'::jsonb, -- counts + timing
  error_message text,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists influencer_fetch_jobs_source_id_idx on public.influencer_fetch_jobs(source_id);
create index if not exists influencer_fetch_jobs_status_idx on public.influencer_fetch_jobs(status);

-- =============================================================================
-- LISTS (user-created lists of influencers)
-- =============================================================================

create table if not exists public.lists (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  description text,
  color text default '#6366f1', -- for UI
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists lists_workspace_id_idx on public.lists(workspace_id);

create table if not exists public.list_influencers (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.lists(id) on delete cascade,
  influencer_id uuid not null references public.influencers(id) on delete cascade,
  added_by uuid references auth.users(id) on delete set null,
  notes text,
  tags jsonb default '[]'::jsonb,
  status text default 'new', -- 'new', 'contacted', 'responded', 'declined', etc.
  created_at timestamptz not null default now(),
  unique (list_id, influencer_id)
);

create index if not exists list_influencers_list_id_idx on public.list_influencers(list_id);
create index if not exists list_influencers_influencer_id_idx on public.list_influencers(influencer_id);

-- =============================================================================
-- RLS POLICIES
-- =============================================================================

alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.credit_ledger enable row level security;
alter table public.influencers enable row level security;
alter table public.data_sources enable row level security;
alter table public.influencer_external_profiles enable row level security;
alter table public.influencer_fetch_jobs enable row level security;
alter table public.lists enable row level security;
alter table public.list_influencers enable row level security;

-- Workspace policies
drop policy if exists "workspaces_select_member" on public.workspaces;
create policy "workspaces_select_member"
on public.workspaces for select
to authenticated
using (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = workspaces.id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "workspaces_update_owner" on public.workspaces;
create policy "workspaces_update_owner"
on public.workspaces for update
to authenticated
using (owner_id = auth.uid())
with check (owner_id = auth.uid());

-- Workspace members policies
drop policy if exists "workspace_members_select_self" on public.workspace_members;
create policy "workspace_members_select_self"
on public.workspace_members for select
to authenticated
using (user_id = auth.uid());

drop policy if exists "workspace_members_insert_owner" on public.workspace_members;
create policy "workspace_members_insert_owner"
on public.workspace_members for insert
to authenticated
with check (
  exists (
    select 1 from public.workspaces w
    where w.id = workspace_members.workspace_id
      and w.owner_id = auth.uid()
  )
);

-- Credit ledger policies
drop policy if exists "credit_ledger_select_member" on public.credit_ledger;
create policy "credit_ledger_select_member"
on public.credit_ledger for select
to authenticated
using (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = credit_ledger.workspace_id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "credit_ledger_insert_owner" on public.credit_ledger;
create policy "credit_ledger_insert_owner"
on public.credit_ledger for insert
to authenticated
with check (
  exists (
    select 1 from public.workspaces w
    where w.id = credit_ledger.workspace_id
      and w.owner_id = auth.uid()
  )
);

-- Influencers: everyone can read (public data), only admins can write (via service role)
drop policy if exists "influencers_select_all" on public.influencers;
create policy "influencers_select_all"
on public.influencers for select
to authenticated
using (true);

-- Data sources policies (workspace members can read/write their sources)
drop policy if exists "data_sources_select_member" on public.data_sources;
create policy "data_sources_select_member"
on public.data_sources for select
to authenticated
using (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = data_sources.workspace_id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "data_sources_insert_member" on public.data_sources;
create policy "data_sources_insert_member"
on public.data_sources for insert
to authenticated
with check (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = data_sources.workspace_id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "data_sources_update_member" on public.data_sources;
create policy "data_sources_update_member"
on public.data_sources for update
to authenticated
using (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = data_sources.workspace_id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "data_sources_delete_member" on public.data_sources;
create policy "data_sources_delete_member"
on public.data_sources for delete
to authenticated
using (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = data_sources.workspace_id
      and m.user_id = auth.uid()
  )
);

-- External profiles: public read like influencers; writes via service role
drop policy if exists "influencer_external_profiles_select_all" on public.influencer_external_profiles;
create policy "influencer_external_profiles_select_all"
on public.influencer_external_profiles for select
to authenticated
using (true);

-- Fetch jobs are workspace-scoped
drop policy if exists "influencer_fetch_jobs_select_member" on public.influencer_fetch_jobs;
create policy "influencer_fetch_jobs_select_member"
on public.influencer_fetch_jobs for select
to authenticated
using (
  exists (
    select 1 from public.data_sources s
    join public.workspace_members m on m.workspace_id = s.workspace_id
    where s.id = influencer_fetch_jobs.source_id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "influencer_fetch_jobs_insert_member" on public.influencer_fetch_jobs;
create policy "influencer_fetch_jobs_insert_member"
on public.influencer_fetch_jobs for insert
to authenticated
with check (
  exists (
    select 1 from public.data_sources s
    join public.workspace_members m on m.workspace_id = s.workspace_id
    where s.id = influencer_fetch_jobs.source_id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "influencer_fetch_jobs_update_member" on public.influencer_fetch_jobs;
create policy "influencer_fetch_jobs_update_member"
on public.influencer_fetch_jobs for update
to authenticated
using (
  exists (
    select 1 from public.data_sources s
    join public.workspace_members m on m.workspace_id = s.workspace_id
    where s.id = influencer_fetch_jobs.source_id
      and m.user_id = auth.uid()
  )
);

-- Lists policies (workspace members can CRUD their lists)
drop policy if exists "lists_select_member" on public.lists;
create policy "lists_select_member"
on public.lists for select
to authenticated
using (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = lists.workspace_id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "lists_insert_member" on public.lists;
create policy "lists_insert_member"
on public.lists for insert
to authenticated
with check (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = lists.workspace_id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "lists_update_member" on public.lists;
create policy "lists_update_member"
on public.lists for update
to authenticated
using (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = lists.workspace_id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "lists_delete_member" on public.lists;
create policy "lists_delete_member"
on public.lists for delete
to authenticated
using (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = lists.workspace_id
      and m.user_id = auth.uid()
  )
);

-- List influencers policies
drop policy if exists "list_influencers_select_member" on public.list_influencers;
create policy "list_influencers_select_member"
on public.list_influencers for select
to authenticated
using (
  exists (
    select 1 from public.lists l
    join public.workspace_members m on m.workspace_id = l.workspace_id
    where l.id = list_influencers.list_id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "list_influencers_insert_member" on public.list_influencers;
create policy "list_influencers_insert_member"
on public.list_influencers for insert
to authenticated
with check (
  exists (
    select 1 from public.lists l
    join public.workspace_members m on m.workspace_id = l.workspace_id
    where l.id = list_influencers.list_id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "list_influencers_delete_member" on public.list_influencers;
create policy "list_influencers_delete_member"
on public.list_influencers for delete
to authenticated
using (
  exists (
    select 1 from public.lists l
    join public.workspace_members m on m.workspace_id = l.workspace_id
    where l.id = list_influencers.list_id
      and m.user_id = auth.uid()
  )
);
