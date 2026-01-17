-- Provider scaffolding for real search (Instagram/TikTok/YouTube)
-- Fixed version that handles the default value properly

do $$ begin
  if exists (
    select 1
    from pg_enum e
    join pg_type t on t.oid = e.enumtypid
    where t.typname = 'influencer_platform' and e.enumlabel = 'twitter'
  ) then
    if exists (
      select 1 from public.influencers where platform::text = 'twitter'
    ) then
      raise exception 'Remove twitter influencers before migrating influencer_platform enum.';
    end if;

    -- Drop the default before altering the type
    alter table public.influencers alter column platform drop default;
    
    -- Rename old type and create new one
    alter type public.influencer_platform rename to influencer_platform_old;
    create type public.influencer_platform as enum ('instagram', 'tiktok', 'youtube');
    
    -- Alter the column type
    alter table public.influencers
      alter column platform type public.influencer_platform
      using platform::text::public.influencer_platform;
    
    -- Re-add the default
    alter table public.influencers alter column platform set default 'instagram'::public.influencer_platform;
    
    -- Drop old type
    drop type public.influencer_platform_old;
  end if;
end $$;

create table if not exists public.data_sources (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  provider text not null,
  name text not null,
  platform public.influencer_platform,
  status text not null default 'active',
  config jsonb not null default '{}'::jsonb,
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
  provider text not null,
  external_id text not null,
  username text,
  profile_url text,
  raw_profile jsonb default '{}'::jsonb,
  fetched_at timestamptz,
  created_at timestamptz not null default now(),
  unique (provider, external_id),
  unique (influencer_id, provider, platform)
);

create index if not exists influencer_external_profiles_influencer_id_idx
  on public.influencer_external_profiles(influencer_id);
create index if not exists influencer_external_profiles_provider_idx
  on public.influencer_external_profiles(provider);
create index if not exists influencer_external_profiles_platform_idx
  on public.influencer_external_profiles(platform);

create table if not exists public.influencer_fetch_jobs (
  id uuid primary key default gen_random_uuid(),
  source_id uuid not null references public.data_sources(id) on delete cascade,
  requested_by uuid references auth.users(id) on delete set null,
  status text not null default 'queued',
  query jsonb default '{}'::jsonb,
  stats jsonb default '{}'::jsonb,
  error_message text,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists influencer_fetch_jobs_source_id_idx on public.influencer_fetch_jobs(source_id);
create index if not exists influencer_fetch_jobs_status_idx on public.influencer_fetch_jobs(status);

alter table public.data_sources enable row level security;
alter table public.influencer_external_profiles enable row level security;
alter table public.influencer_fetch_jobs enable row level security;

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

drop policy if exists "influencer_external_profiles_select_all" on public.influencer_external_profiles;
create policy "influencer_external_profiles_select_all"
on public.influencer_external_profiles for select
to authenticated
using (true);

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
