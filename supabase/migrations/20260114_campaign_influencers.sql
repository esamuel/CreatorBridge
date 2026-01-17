-- Add campaign_influencers junction table
-- This links influencers to campaigns before emails are generated

create table if not exists public.campaign_influencers (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.outreach_campaigns(id) on delete cascade,
  influencer_id uuid not null references public.influencers(id) on delete cascade,
  
  -- Email draft (before sending)
  email_subject text,
  email_body text,
  email_status text default 'not_contacted', -- 'not_contacted', 'draft', 'sent', 'opened', 'replied'
  
  -- Timestamps
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  
  -- Unique constraint
  unique(campaign_id, influencer_id)
);

create index if not exists campaign_influencers_campaign_id_idx on public.campaign_influencers(campaign_id);
create index if not exists campaign_influencers_influencer_id_idx on public.campaign_influencers(influencer_id);
create index if not exists campaign_influencers_email_status_idx on public.campaign_influencers(email_status);

-- RLS Policies
alter table public.campaign_influencers enable row level security;

create policy "Users can view campaign influencers in their workspace"
  on public.campaign_influencers for select
  using (
    exists (
      select 1 from public.outreach_campaigns
      where outreach_campaigns.id = campaign_influencers.campaign_id
      and outreach_campaigns.workspace_id in (
        select workspace_id from public.workspace_members
        where user_id = auth.uid()
      )
    )
  );

create policy "Users can insert campaign influencers in their workspace"
  on public.campaign_influencers for insert
  with check (
    exists (
      select 1 from public.outreach_campaigns
      where outreach_campaigns.id = campaign_influencers.campaign_id
      and outreach_campaigns.workspace_id in (
        select workspace_id from public.workspace_members
        where user_id = auth.uid()
      )
    )
  );

create policy "Users can update campaign influencers in their workspace"
  on public.campaign_influencers for update
  using (
    exists (
      select 1 from public.outreach_campaigns
      where outreach_campaigns.id = campaign_influencers.campaign_id
      and outreach_campaigns.workspace_id in (
        select workspace_id from public.workspace_members
        where user_id = auth.uid()
      )
    )
  );

create policy "Users can delete campaign influencers in their workspace"
  on public.campaign_influencers for delete
  using (
    exists (
      select 1 from public.outreach_campaigns
      where outreach_campaigns.id = campaign_influencers.campaign_id
      and outreach_campaigns.workspace_id in (
        select workspace_id from public.workspace_members
        where user_id = auth.uid()
      )
    )
  );
