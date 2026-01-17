-- CreatorBridge Outreach & Relationship Management Schema
-- Run this AFTER the main schema.sql

-- =============================================================================
-- EMAIL TEMPLATES
-- =============================================================================

create table if not exists public.email_templates (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  subject text not null,
  body text not null, -- HTML or plain text with variables like {{influencer_name}}, {{brand_name}}
  variables jsonb default '[]'::jsonb, -- e.g. ["influencer_name", "brand_name", "product_name"]
  is_default boolean default false,
  category text default 'outreach', -- 'outreach', 'follow_up', 'content_request', 'payment'
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists email_templates_workspace_id_idx on public.email_templates(workspace_id);
create index if not exists email_templates_category_idx on public.email_templates(category);

-- =============================================================================
-- OUTREACH CAMPAIGNS
-- =============================================================================

create table if not exists public.outreach_campaigns (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  description text,
  email_template_id uuid references public.email_templates(id) on delete set null,
  
  -- Stats
  total_sent integer default 0,
  total_delivered integer default 0,
  total_opened integer default 0,
  total_replied integer default 0,
  total_bounced integer default 0,
  
  status text default 'draft', -- 'draft', 'active', 'paused', 'completed'
  
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists outreach_campaigns_workspace_id_idx on public.outreach_campaigns(workspace_id);
create index if not exists outreach_campaigns_status_idx on public.outreach_campaigns(status);

-- =============================================================================
-- OUTREACH EMAILS
-- =============================================================================

create table if not exists public.outreach_emails (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  campaign_id uuid references public.outreach_campaigns(id) on delete set null,
  influencer_id uuid not null references public.influencers(id) on delete cascade,
  list_id uuid references public.lists(id) on delete set null,
  
  -- Email details
  to_email text not null,
  subject text not null,
  body text not null,
  
  -- Status tracking
  status text not null default 'draft', -- 'draft', 'scheduled', 'sent', 'delivered', 'opened', 'clicked', 'replied', 'bounced', 'failed'
  scheduled_at timestamptz,
  sent_at timestamptz,
  delivered_at timestamptz,
  opened_at timestamptz,
  clicked_at timestamptz,
  replied_at timestamptz,
  bounced_at timestamptz,
  
  -- Follow-up tracking
  is_follow_up boolean default false,
  parent_email_id uuid references public.outreach_emails(id) on delete set null,
  follow_up_sequence_number integer default 1,
  
  -- Metadata
  provider_message_id text, -- ID from email service provider (SendGrid, Mailgun, etc.)
  error_message text,
  open_count integer default 0,
  click_count integer default 0,
  
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists outreach_emails_workspace_id_idx on public.outreach_emails(workspace_id);
create index if not exists outreach_emails_campaign_id_idx on public.outreach_emails(campaign_id);
create index if not exists outreach_emails_influencer_id_idx on public.outreach_emails(influencer_id);
create index if not exists outreach_emails_status_idx on public.outreach_emails(status);
create index if not exists outreach_emails_scheduled_at_idx on public.outreach_emails(scheduled_at) where status = 'scheduled';
create index if not exists outreach_emails_parent_email_id_idx on public.outreach_emails(parent_email_id);

-- =============================================================================
-- FOLLOW-UP RULES
-- =============================================================================

create table if not exists public.follow_up_rules (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  campaign_id uuid references public.outreach_campaigns(id) on delete cascade,
  
  name text not null,
  sequence_number integer not null, -- 1 = first follow-up, 2 = second, etc.
  delay_days integer not null, -- days after previous email
  email_template_id uuid references public.email_templates(id) on delete set null,
  
  -- Conditions
  only_if_not_opened boolean default false,
  only_if_not_replied boolean default true,
  only_if_not_clicked boolean default false,
  
  is_active boolean default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  
  unique (campaign_id, sequence_number)
);

create index if not exists follow_up_rules_workspace_id_idx on public.follow_up_rules(workspace_id);
create index if not exists follow_up_rules_campaign_id_idx on public.follow_up_rules(campaign_id);

-- =============================================================================
-- INFLUENCER RELATIONSHIPS (Extended Profile)
-- =============================================================================

create table if not exists public.influencer_relationships (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  influencer_id uuid not null references public.influencers(id) on delete cascade,
  
  -- Contact details (workspace-specific)
  primary_email text,
  secondary_email text,
  phone text,
  whatsapp text,
  instagram_dm text,
  other_contacts jsonb default '{}'::jsonb, -- flexible for other platforms
  
  -- Custom fields (flexible JSONB for custom categories)
  custom_fields jsonb default '{}'::jsonb, -- e.g. {"shipping_address": "...", "product_size": "M", "ugc_rights": true}
  
  -- Campaign-specific data
  coupon_codes jsonb default '[]'::jsonb, -- e.g. [{"campaign_id": "...", "code": "INFLUENCER20", "expires_at": "..."}]
  
  -- Relationship stage
  stage text default 'prospect', -- 'prospect', 'contacted', 'negotiating', 'active', 'completed', 'declined', 'paused'
  
  -- Notes
  notes text,
  
  -- Ratings (optional)
  performance_rating integer, -- 1-5 stars
  communication_rating integer, -- 1-5 stars
  
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, influencer_id)
);

create index if not exists influencer_relationships_workspace_id_idx on public.influencer_relationships(workspace_id);
create index if not exists influencer_relationships_influencer_id_idx on public.influencer_relationships(influencer_id);
create index if not exists influencer_relationships_stage_idx on public.influencer_relationships(stage);

-- =============================================================================
-- ACTIVITY LOG
-- =============================================================================

create table if not exists public.influencer_activities (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  influencer_id uuid not null references public.influencers(id) on delete cascade,
  campaign_id uuid references public.outreach_campaigns(id) on delete set null,
  
  activity_type text not null, -- 'email_sent', 'email_opened', 'email_replied', 'call', 'meeting', 'content_approved', 'payment_sent', 'note_added', 'status_changed', 'added_to_list', 'removed_from_list'
  title text not null,
  description text,
  metadata jsonb default '{}'::jsonb, -- flexible data for each activity type
  
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists influencer_activities_workspace_id_idx on public.influencer_activities(workspace_id);
create index if not exists influencer_activities_influencer_id_idx on public.influencer_activities(influencer_id);
create index if not exists influencer_activities_campaign_id_idx on public.influencer_activities(campaign_id);
create index if not exists influencer_activities_created_at_idx on public.influencer_activities(created_at desc);
create index if not exists influencer_activities_activity_type_idx on public.influencer_activities(activity_type);

-- =============================================================================
-- CUSTOM FIELD CATEGORIES
-- =============================================================================

create table if not exists public.custom_field_categories (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  
  name text not null, -- e.g. "Shipping Info", "Content Preferences"
  description text,
  fields jsonb not null default '[]'::jsonb, -- e.g. [{"key": "address", "label": "Shipping Address", "type": "text", "required": false}, ...]
  
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists custom_field_categories_workspace_id_idx on public.custom_field_categories(workspace_id);

-- =============================================================================
-- CALENDAR EVENTS
-- =============================================================================

create table if not exists public.calendar_events (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  influencer_id uuid references public.influencers(id) on delete cascade,
  campaign_id uuid references public.outreach_campaigns(id) on delete cascade,
  outreach_email_id uuid references public.outreach_emails(id) on delete set null,
  
  title text not null,
  description text,
  event_type text not null, -- 'follow_up', 'content_deadline', 'call', 'meeting', 'payment_due', 'review', 'other'
  
  start_time timestamptz not null,
  end_time timestamptz,
  all_day boolean default false,
  
  -- Reminders
  reminder_enabled boolean default true,
  reminder_minutes_before integer default 60, -- 60 minutes = 1 hour before
  reminder_sent boolean default false,
  
  -- Status
  status text default 'scheduled', -- 'scheduled', 'completed', 'cancelled', 'rescheduled'
  completed_at timestamptz,
  
  -- Auto-created events (for follow-ups)
  is_auto_created boolean default false,
  auto_send_email boolean default false, -- if true, automatically send follow-up email at start_time
  
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists calendar_events_workspace_id_idx on public.calendar_events(workspace_id);
create index if not exists calendar_events_influencer_id_idx on public.calendar_events(influencer_id);
create index if not exists calendar_events_campaign_id_idx on public.calendar_events(campaign_id);
create index if not exists calendar_events_start_time_idx on public.calendar_events(start_time);
create index if not exists calendar_events_status_idx on public.calendar_events(status);
create index if not exists calendar_events_event_type_idx on public.calendar_events(event_type);

-- =============================================================================
-- CONTENT BRIEFS
-- =============================================================================

create table if not exists public.content_briefs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  campaign_id uuid references public.outreach_campaigns(id) on delete cascade,
  influencer_id uuid not null references public.influencers(id) on delete cascade,
  
  title text not null,
  description text,
  content_type text, -- 'post', 'story', 'reel', 'video', 'blog', 'ugc'
  
  -- Requirements
  requirements jsonb default '{}'::jsonb, -- e.g. {"hashtags": ["#brand"], "mentions": ["@brand"], "dos": [...], "donts": [...]}
  
  -- Deliverables
  deliverables jsonb default '[]'::jsonb, -- e.g. [{"type": "instagram_post", "quantity": 2, "due_date": "..."}]
  
  -- Deadlines
  draft_due_date timestamptz,
  final_due_date timestamptz,
  publish_date timestamptz,
  
  -- Status
  status text default 'pending', -- 'pending', 'draft_submitted', 'revisions_requested', 'approved', 'published'
  
  -- Files/Links
  attachments jsonb default '[]'::jsonb, -- e.g. [{"name": "product_images.zip", "url": "..."}]
  
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists content_briefs_workspace_id_idx on public.content_briefs(workspace_id);
create index if not exists content_briefs_campaign_id_idx on public.content_briefs(campaign_id);
create index if not exists content_briefs_influencer_id_idx on public.content_briefs(influencer_id);
create index if not exists content_briefs_status_idx on public.content_briefs(status);
create index if not exists content_briefs_final_due_date_idx on public.content_briefs(final_due_date);

-- =============================================================================
-- RLS POLICIES
-- =============================================================================

-- Email Templates
alter table public.email_templates enable row level security;

drop policy if exists "email_templates_select_member" on public.email_templates;
create policy "email_templates_select_member"
on public.email_templates for select
to authenticated
using (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = email_templates.workspace_id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "email_templates_insert_member" on public.email_templates;
create policy "email_templates_insert_member"
on public.email_templates for insert
to authenticated
with check (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = email_templates.workspace_id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "email_templates_update_member" on public.email_templates;
create policy "email_templates_update_member"
on public.email_templates for update
to authenticated
using (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = email_templates.workspace_id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "email_templates_delete_member" on public.email_templates;
create policy "email_templates_delete_member"
on public.email_templates for delete
to authenticated
using (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = email_templates.workspace_id
      and m.user_id = auth.uid()
  )
);

-- Outreach Campaigns
alter table public.outreach_campaigns enable row level security;

drop policy if exists "outreach_campaigns_select_member" on public.outreach_campaigns;
create policy "outreach_campaigns_select_member"
on public.outreach_campaigns for select
to authenticated
using (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = outreach_campaigns.workspace_id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "outreach_campaigns_insert_member" on public.outreach_campaigns;
create policy "outreach_campaigns_insert_member"
on public.outreach_campaigns for insert
to authenticated
with check (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = outreach_campaigns.workspace_id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "outreach_campaigns_update_member" on public.outreach_campaigns;
create policy "outreach_campaigns_update_member"
on public.outreach_campaigns for update
to authenticated
using (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = outreach_campaigns.workspace_id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "outreach_campaigns_delete_member" on public.outreach_campaigns;
create policy "outreach_campaigns_delete_member"
on public.outreach_campaigns for delete
to authenticated
using (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = outreach_campaigns.workspace_id
      and m.user_id = auth.uid()
  )
);

-- Outreach Emails
alter table public.outreach_emails enable row level security;

drop policy if exists "outreach_emails_select_member" on public.outreach_emails;
create policy "outreach_emails_select_member"
on public.outreach_emails for select
to authenticated
using (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = outreach_emails.workspace_id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "outreach_emails_insert_member" on public.outreach_emails;
create policy "outreach_emails_insert_member"
on public.outreach_emails for insert
to authenticated
with check (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = outreach_emails.workspace_id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "outreach_emails_update_member" on public.outreach_emails;
create policy "outreach_emails_update_member"
on public.outreach_emails for update
to authenticated
using (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = outreach_emails.workspace_id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "outreach_emails_delete_member" on public.outreach_emails;
create policy "outreach_emails_delete_member"
on public.outreach_emails for delete
to authenticated
using (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = outreach_emails.workspace_id
      and m.user_id = auth.uid()
  )
);

-- Follow-up Rules
alter table public.follow_up_rules enable row level security;

drop policy if exists "follow_up_rules_select_member" on public.follow_up_rules;
create policy "follow_up_rules_select_member"
on public.follow_up_rules for select
to authenticated
using (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = follow_up_rules.workspace_id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "follow_up_rules_insert_member" on public.follow_up_rules;
create policy "follow_up_rules_insert_member"
on public.follow_up_rules for insert
to authenticated
with check (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = follow_up_rules.workspace_id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "follow_up_rules_update_member" on public.follow_up_rules;
create policy "follow_up_rules_update_member"
on public.follow_up_rules for update
to authenticated
using (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = follow_up_rules.workspace_id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "follow_up_rules_delete_member" on public.follow_up_rules;
create policy "follow_up_rules_delete_member"
on public.follow_up_rules for delete
to authenticated
using (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = follow_up_rules.workspace_id
      and m.user_id = auth.uid()
  )
);

-- Influencer Relationships
alter table public.influencer_relationships enable row level security;

drop policy if exists "influencer_relationships_select_member" on public.influencer_relationships;
create policy "influencer_relationships_select_member"
on public.influencer_relationships for select
to authenticated
using (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = influencer_relationships.workspace_id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "influencer_relationships_insert_member" on public.influencer_relationships;
create policy "influencer_relationships_insert_member"
on public.influencer_relationships for insert
to authenticated
with check (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = influencer_relationships.workspace_id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "influencer_relationships_update_member" on public.influencer_relationships;
create policy "influencer_relationships_update_member"
on public.influencer_relationships for update
to authenticated
using (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = influencer_relationships.workspace_id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "influencer_relationships_delete_member" on public.influencer_relationships;
create policy "influencer_relationships_delete_member"
on public.influencer_relationships for delete
to authenticated
using (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = influencer_relationships.workspace_id
      and m.user_id = auth.uid()
  )
);

-- Influencer Activities
alter table public.influencer_activities enable row level security;

drop policy if exists "influencer_activities_select_member" on public.influencer_activities;
create policy "influencer_activities_select_member"
on public.influencer_activities for select
to authenticated
using (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = influencer_activities.workspace_id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "influencer_activities_insert_member" on public.influencer_activities;
create policy "influencer_activities_insert_member"
on public.influencer_activities for insert
to authenticated
with check (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = influencer_activities.workspace_id
      and m.user_id = auth.uid()
  )
);

-- Custom Field Categories
alter table public.custom_field_categories enable row level security;

drop policy if exists "custom_field_categories_select_member" on public.custom_field_categories;
create policy "custom_field_categories_select_member"
on public.custom_field_categories for select
to authenticated
using (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = custom_field_categories.workspace_id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "custom_field_categories_insert_member" on public.custom_field_categories;
create policy "custom_field_categories_insert_member"
on public.custom_field_categories for insert
to authenticated
with check (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = custom_field_categories.workspace_id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "custom_field_categories_update_member" on public.custom_field_categories;
create policy "custom_field_categories_update_member"
on public.custom_field_categories for update
to authenticated
using (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = custom_field_categories.workspace_id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "custom_field_categories_delete_member" on public.custom_field_categories;
create policy "custom_field_categories_delete_member"
on public.custom_field_categories for delete
to authenticated
using (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = custom_field_categories.workspace_id
      and m.user_id = auth.uid()
  )
);

-- Calendar Events
alter table public.calendar_events enable row level security;

drop policy if exists "calendar_events_select_member" on public.calendar_events;
create policy "calendar_events_select_member"
on public.calendar_events for select
to authenticated
using (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = calendar_events.workspace_id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "calendar_events_insert_member" on public.calendar_events;
create policy "calendar_events_insert_member"
on public.calendar_events for insert
to authenticated
with check (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = calendar_events.workspace_id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "calendar_events_update_member" on public.calendar_events;
create policy "calendar_events_update_member"
on public.calendar_events for update
to authenticated
using (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = calendar_events.workspace_id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "calendar_events_delete_member" on public.calendar_events;
create policy "calendar_events_delete_member"
on public.calendar_events for delete
to authenticated
using (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = calendar_events.workspace_id
      and m.user_id = auth.uid()
  )
);

-- Content Briefs
alter table public.content_briefs enable row level security;

drop policy if exists "content_briefs_select_member" on public.content_briefs;
create policy "content_briefs_select_member"
on public.content_briefs for select
to authenticated
using (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = content_briefs.workspace_id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "content_briefs_insert_member" on public.content_briefs;
create policy "content_briefs_insert_member"
on public.content_briefs for insert
to authenticated
with check (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = content_briefs.workspace_id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "content_briefs_update_member" on public.content_briefs;
create policy "content_briefs_update_member"
on public.content_briefs for update
to authenticated
using (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = content_briefs.workspace_id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "content_briefs_delete_member" on public.content_briefs;
create policy "content_briefs_delete_member"
on public.content_briefs for delete
to authenticated
using (
  exists (
    select 1 from public.workspace_members m
    where m.workspace_id = content_briefs.workspace_id
      and m.user_id = auth.uid()
  )
);

-- =============================================================================
-- HELPER FUNCTIONS
-- =============================================================================

-- Function to log activity automatically
create or replace function public.log_influencer_activity(
  p_workspace_id uuid,
  p_influencer_id uuid,
  p_activity_type text,
  p_title text,
  p_description text default null,
  p_metadata jsonb default '{}'::jsonb,
  p_campaign_id uuid default null
)
returns uuid
language plpgsql
security definer
as $$
declare
  v_activity_id uuid;
begin
  insert into public.influencer_activities (
    workspace_id,
    influencer_id,
    campaign_id,
    activity_type,
    title,
    description,
    metadata,
    created_by
  ) values (
    p_workspace_id,
    p_influencer_id,
    p_campaign_id,
    p_activity_type,
    p_title,
    p_description,
    p_metadata,
    auth.uid()
  )
  returning id into v_activity_id;
  
  return v_activity_id;
end;
$$;

-- Trigger to update campaign stats when email status changes
create or replace function public.update_campaign_stats()
returns trigger
language plpgsql
security definer
as $$
begin
  if new.campaign_id is not null then
    update public.outreach_campaigns
    set
      total_sent = (select count(*) from public.outreach_emails where campaign_id = new.campaign_id and status in ('sent', 'delivered', 'opened', 'clicked', 'replied')),
      total_delivered = (select count(*) from public.outreach_emails where campaign_id = new.campaign_id and status in ('delivered', 'opened', 'clicked', 'replied')),
      total_opened = (select count(*) from public.outreach_emails where campaign_id = new.campaign_id and status in ('opened', 'clicked', 'replied')),
      total_replied = (select count(*) from public.outreach_emails where campaign_id = new.campaign_id and status = 'replied'),
      total_bounced = (select count(*) from public.outreach_emails where campaign_id = new.campaign_id and status = 'bounced'),
      updated_at = now()
    where id = new.campaign_id;
  end if;
  
  return new;
end;
$$;

drop trigger if exists trg_update_campaign_stats on public.outreach_emails;
create trigger trg_update_campaign_stats
after insert or update of status on public.outreach_emails
for each row execute function public.update_campaign_stats();
