-- =====================================================================
-- MICRO INFLUENCER AUDIT SYSTEM
-- Migration: 20260124_influencer_audit_system.sql
-- Purpose: Add comprehensive audit capabilities with Reels metrics
-- =====================================================================

-- =====================================================================
-- PART 1: Extend influencers table with Reels metrics
-- =====================================================================

-- Add Reels Performance Metrics
ALTER TABLE public.influencers
  ADD COLUMN IF NOT EXISTS reels_median_views integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS reels_views_to_followers_ratio numeric(5,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS reels_engagement_rate numeric(5,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS reels_save_rate numeric(5,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS reels_share_rate numeric(5,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS reels_comment_rate numeric(5,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS reels_avg_watch_time integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS reels_retention_25pct numeric(5,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS reels_retention_50pct numeric(5,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS reels_retention_100pct numeric(5,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS reels_non_follower_reach_pct numeric(5,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS reels_posting_frequency numeric(5,2) DEFAULT 0;

-- Add Audit & Quality Scores
ALTER TABLE public.influencers
  ADD COLUMN IF NOT EXISTS audit_brand_fit_score integer DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS audit_safety_score integer DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS audit_authenticity_score integer DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS audit_growth_stability_score integer DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS audit_overall_grade text DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS audit_notes jsonb DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS audit_risk_flags jsonb DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS audit_last_updated timestamptz DEFAULT NULL;

-- Add Collaboration Readiness
ALTER TABLE public.influencers
  ADD COLUMN IF NOT EXISTS collaboration_readiness_score integer DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS past_brand_collabs jsonb DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS deliverables_proposed jsonb DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS media_kit_url text DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS usage_rights_terms jsonb DEFAULT '{}'::jsonb;

-- Add ROI Metrics
ALTER TABLE public.influencers
  ADD COLUMN IF NOT EXISTS estimated_cpv numeric(10,4) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS estimated_cpm numeric(10,2) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS estimated_cpe numeric(10,4) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS pricing_rate integer DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS pricing_currency text DEFAULT 'USD';

-- Add indexes for new audit fields
CREATE INDEX IF NOT EXISTS influencers_audit_overall_grade_idx 
  ON public.influencers(audit_overall_grade) 
  WHERE audit_overall_grade IS NOT NULL;

CREATE INDEX IF NOT EXISTS influencers_reels_engagement_rate_idx 
  ON public.influencers(reels_engagement_rate);

CREATE INDEX IF NOT EXISTS influencers_audit_brand_fit_score_idx 
  ON public.influencers(audit_brand_fit_score) 
  WHERE audit_brand_fit_score IS NOT NULL;

CREATE INDEX IF NOT EXISTS influencers_audit_authenticity_score_idx 
  ON public.influencers(audit_authenticity_score) 
  WHERE audit_authenticity_score IS NOT NULL;

CREATE INDEX IF NOT EXISTS influencers_pricing_rate_idx 
  ON public.influencers(pricing_rate) 
  WHERE pricing_rate IS NOT NULL;

-- =====================================================================
-- PART 2: Create influencer_reels_metrics table
-- =====================================================================

CREATE TABLE IF NOT EXISTS public.influencer_reels_metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  influencer_id uuid NOT NULL REFERENCES public.influencers(id) ON DELETE CASCADE,
  
  -- Reel identification
  reel_url text,
  reel_external_id text,
  reel_title text,
  
  -- Core metrics
  views integer DEFAULT 0,
  reach integer DEFAULT 0,
  likes integer DEFAULT 0,
  comments integer DEFAULT 0,
  shares integer DEFAULT 0,
  saves integer DEFAULT 0,
  
  -- Watch time & retention
  watch_time_seconds integer DEFAULT 0,
  avg_watch_percentage numeric(5,2) DEFAULT 0,
  retention_data jsonb DEFAULT '{}'::jsonb, -- {"25": 45, "50": 25, "75": 15, "100": 8}
  
  -- Discovery metrics
  profile_visits integer DEFAULT 0,
  link_clicks integer DEFAULT 0,
  non_follower_reach integer DEFAULT 0,
  
  -- Velocity (early traction)
  views_24h integer DEFAULT 0,
  views_48h integer DEFAULT 0,
  
  -- Content analysis
  duration_seconds integer DEFAULT 0,
  content_type text, -- 'tutorial', 'lifestyle', 'product_review', etc.
  hook_quality_score integer, -- 1-10 manual or AI score
  
  -- Timestamps
  posted_at timestamptz,
  fetched_at timestamptz DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes for reels metrics
CREATE INDEX IF NOT EXISTS influencer_reels_metrics_influencer_id_idx 
  ON public.influencer_reels_metrics(influencer_id);

CREATE INDEX IF NOT EXISTS influencer_reels_metrics_posted_at_idx 
  ON public.influencer_reels_metrics(posted_at DESC);

CREATE INDEX IF NOT EXISTS influencer_reels_metrics_views_idx 
  ON public.influencer_reels_metrics(views DESC);

-- Unique constraint to prevent duplicate reels
CREATE UNIQUE INDEX IF NOT EXISTS influencer_reels_metrics_unique_reel_idx 
  ON public.influencer_reels_metrics(influencer_id, reel_external_id) 
  WHERE reel_external_id IS NOT NULL;

-- =====================================================================
-- PART 3: Create influencer_audits table
-- =====================================================================

CREATE TABLE IF NOT EXISTS public.influencer_audits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  influencer_id uuid NOT NULL REFERENCES public.influencers(id) ON DELETE CASCADE,
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  audited_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  
  -- 1) Profile Snapshot
  profile_snapshot jsonb DEFAULT '{}'::jsonb,
  -- Example: {
  --   "handle": "@username",
  --   "platform": "instagram",
  --   "niche": "fitness",
  --   "followers": 45000,
  --   "avg_reels_views": 12000,
  --   "country": "US",
  --   "top_audience_countries": [{"country": "US", "pct": 65}],
  --   "contact": "email@example.com",
  --   "past_collabs": ["Nike", "Gymshark"],
  --   "deliverables": "3 Reels, 2 Stories",
  --   "usage_rights": "90 days, US only"
  -- }
  
  -- 2) Brand Fit & Safety
  brand_fit_safety jsonb DEFAULT '{}'::jsonb,
  -- Example: {
  --   "visual_style_match": true,
  --   "values_aligned": true,
  --   "no_competitor_ties": true,
  --   "compliant_claims": true,
  --   "no_copyright_issues": true,
  --   "content_safe": true,
  --   "notes": "Perfect fit for wellness brand"
  -- }
  
  -- 3) Audience Quality & Authenticity
  audience_quality jsonb DEFAULT '{}'::jsonb,
  -- Example: {
  --   "demographics_match": true,
  --   "realistic_growth": true,
  --   "authentic_comments": true,
  --   "healthy_engagement": true,
  --   "story_views_consistent": true,
  --   "non_follower_reach_pct": 65,
  --   "notes": "High quality audience, 80% US-based"
  -- }
  
  -- 4) Reels Metrics Summary (calculated from last 12 reels)
  reels_metrics_summary jsonb DEFAULT '{}'::jsonb,
  -- Example: {
  --   "median_views": 12000,
  --   "views_to_followers_ratio": 0.85,
  --   "engagement_rate": 6.5,
  --   "save_rate": 1.2,
  --   "share_rate": 2.1,
  --   "comment_rate": 0.3,
  --   "avg_watch_time": 8,
  --   "retention_25pct": 45,
  --   "retention_50pct": 22,
  --   "retention_100pct": 8,
  --   "velocity_24h_pct": 70,
  --   "non_follower_reach_pct": 65,
  --   "profile_visit_rate": 0.5,
  --   "posting_frequency": 3.5
  -- }
  
  -- 5) Growth & Stability
  growth_stability jsonb DEFAULT '{}'::jsonb,
  -- Example: {
  --   "follower_growth_90d": 8,
  --   "no_engagement_drops": true,
  --   "content_evolution_aligned": true,
  --   "notes": "Steady 8% growth over 90 days"
  -- }
  
  -- 6) Risk Flags
  risk_flags jsonb DEFAULT '[]'::jsonb,
  -- Example: [
  --   "frequent_giveaways",
  --   "low_retention_high_views"
  -- ]
  
  -- 7) Pricing & ROI Estimates
  pricing_roi jsonb DEFAULT '{}'::jsonb,
  -- Example: {
  --   "proposed_rate": 500,
  --   "currency": "USD",
  --   "deliverables": "3 Reels over 2 weeks",
  --   "usage_rights_duration": "90 days",
  --   "usage_rights_territory": "US",
  --   "exclusivity_fee": 200,
  --   "expected_views": 36000,
  --   "expected_engagements": 2340,
  --   "cpv": 0.0139,
  --   "cpm": 13.89,
  --   "cpe": 0.21,
  --   "estimated_revenue": 1200,
  --   "estimated_roas": 2.4
  -- }
  
  -- 8) Collaboration Readiness
  collaboration_readiness jsonb DEFAULT '{}'::jsonb,
  -- Example: {
  --   "responsive_professional": true,
  --   "clear_creative_process": true,
  --   "open_to_guidelines": true,
  --   "can_integrate_naturally": true,
  --   "will_use_utm_links": true,
  --   "can_deliver_raw_files": true,
  --   "notes": "Very professional, quick turnaround"
  -- }
  
  -- 9) Decision & Next Steps
  overall_grade text, -- 'A', 'B', 'C', 'D', 'F'
  go_no_go text, -- 'go', 'no-go', 'test'
  decision_notes text,
  
  -- 10) Test Plan (if go_no_go = 'test')
  test_plan jsonb DEFAULT '{}'::jsonb,
  -- Example: {
  --   "test_type": "A/B hooks",
  --   "num_reels": 3,
  --   "duration_weeks": 3,
  --   "utm_tracking": true,
  --   "kpis": ["expected_views", "engagement_rate", "save_rate", "profile_visits"],
  --   "measurement_window_days": 14,
  --   "makegood_threshold": 8000,
  --   "bonus_threshold": 20000
  -- }
  
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes for audits
CREATE INDEX IF NOT EXISTS influencer_audits_influencer_id_idx 
  ON public.influencer_audits(influencer_id);

CREATE INDEX IF NOT EXISTS influencer_audits_workspace_id_idx 
  ON public.influencer_audits(workspace_id);

CREATE INDEX IF NOT EXISTS influencer_audits_audited_by_idx 
  ON public.influencer_audits(audited_by);

CREATE INDEX IF NOT EXISTS influencer_audits_overall_grade_idx 
  ON public.influencer_audits(overall_grade) 
  WHERE overall_grade IS NOT NULL;

CREATE INDEX IF NOT EXISTS influencer_audits_go_no_go_idx 
  ON public.influencer_audits(go_no_go) 
  WHERE go_no_go IS NOT NULL;

CREATE INDEX IF NOT EXISTS influencer_audits_created_at_idx 
  ON public.influencer_audits(created_at DESC);

-- =====================================================================
-- PART 4: Helper function to calculate Reels metrics summary
-- =====================================================================

CREATE OR REPLACE FUNCTION public.calculate_reels_metrics_summary(p_influencer_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
AS $$
DECLARE
  v_result jsonb;
  v_median_views numeric;
  v_avg_engagement_rate numeric;
  v_avg_save_rate numeric;
  v_avg_share_rate numeric;
  v_avg_comment_rate numeric;
  v_follower_count integer;
BEGIN
  -- Get follower count
  SELECT followers INTO v_follower_count
  FROM public.influencers
  WHERE id = p_influencer_id;
  
  -- Calculate median views from last 12 reels
  SELECT PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY views)
  INTO v_median_views
  FROM (
    SELECT views
    FROM public.influencer_reels_metrics
    WHERE influencer_id = p_influencer_id
      AND posted_at IS NOT NULL
    ORDER BY posted_at DESC
    LIMIT 12
  ) recent_reels;
  
  -- Calculate average rates from last 12 reels
  SELECT 
    AVG(CASE WHEN views > 0 THEN ((likes + comments + shares + saves)::numeric / views * 100) ELSE 0 END),
    AVG(CASE WHEN views > 0 THEN (saves::numeric / views * 100) ELSE 0 END),
    AVG(CASE WHEN views > 0 THEN (shares::numeric / views * 100) ELSE 0 END),
    AVG(CASE WHEN views > 0 THEN (comments::numeric / views * 100) ELSE 0 END)
  INTO 
    v_avg_engagement_rate,
    v_avg_save_rate,
    v_avg_share_rate,
    v_avg_comment_rate
  FROM (
    SELECT views, likes, comments, shares, saves
    FROM public.influencer_reels_metrics
    WHERE influencer_id = p_influencer_id
      AND posted_at IS NOT NULL
    ORDER BY posted_at DESC
    LIMIT 12
  ) recent_reels;
  
  -- Build result JSON
  v_result := jsonb_build_object(
    'median_views', COALESCE(v_median_views, 0),
    'views_to_followers_ratio', 
      CASE 
        WHEN v_follower_count > 0 THEN ROUND((v_median_views / v_follower_count)::numeric, 2)
        ELSE 0 
      END,
    'engagement_rate', ROUND(COALESCE(v_avg_engagement_rate, 0), 2),
    'save_rate', ROUND(COALESCE(v_avg_save_rate, 0), 2),
    'share_rate', ROUND(COALESCE(v_avg_share_rate, 0), 2),
    'comment_rate', ROUND(COALESCE(v_avg_comment_rate, 0), 2),
    'calculated_at', now()
  );
  
  RETURN v_result;
END;
$$;

-- =====================================================================
-- PART 5: Trigger to auto-update influencer summary on reels insert
-- =====================================================================

CREATE OR REPLACE FUNCTION public.update_influencer_reels_summary()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  v_summary jsonb;
  v_median_views numeric;
  v_follower_count integer;
BEGIN
  -- Get current follower count
  SELECT followers INTO v_follower_count
  FROM public.influencers
  WHERE id = NEW.influencer_id;
  
  -- Calculate median views from last 12 reels
  SELECT PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY views)
  INTO v_median_views
  FROM (
    SELECT views
    FROM public.influencer_reels_metrics
    WHERE influencer_id = NEW.influencer_id
      AND posted_at IS NOT NULL
    ORDER BY posted_at DESC
    LIMIT 12
  ) recent_reels;
  
  -- Update influencer record with new median
  UPDATE public.influencers
  SET 
    reels_median_views = COALESCE(v_median_views, 0),
    reels_views_to_followers_ratio = 
      CASE 
        WHEN v_follower_count > 0 THEN ROUND((v_median_views / v_follower_count)::numeric, 2)
        ELSE 0 
      END,
    profile_updated_at = now()
  WHERE id = NEW.influencer_id;
  
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_update_influencer_reels_summary ON public.influencer_reels_metrics;
CREATE TRIGGER trg_update_influencer_reels_summary
AFTER INSERT OR UPDATE ON public.influencer_reels_metrics
FOR EACH ROW
EXECUTE FUNCTION public.update_influencer_reels_summary();

-- =====================================================================
-- PART 6: RLS Policies for new tables
-- =====================================================================

-- Enable RLS
ALTER TABLE public.influencer_reels_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.influencer_audits ENABLE ROW LEVEL SECURITY;

-- Reels metrics: everyone can read (public data), service role can write
DROP POLICY IF EXISTS "influencer_reels_metrics_select_all" ON public.influencer_reels_metrics;
CREATE POLICY "influencer_reels_metrics_select_all"
ON public.influencer_reels_metrics FOR SELECT
TO authenticated
USING (true);

DROP POLICY IF EXISTS "influencer_reels_metrics_insert_authenticated" ON public.influencer_reels_metrics;
CREATE POLICY "influencer_reels_metrics_insert_authenticated"
ON public.influencer_reels_metrics FOR INSERT
TO authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "influencer_reels_metrics_update_authenticated" ON public.influencer_reels_metrics;
CREATE POLICY "influencer_reels_metrics_update_authenticated"
ON public.influencer_reels_metrics FOR UPDATE
TO authenticated
USING (true);

-- Audits: workspace members can CRUD their audits
DROP POLICY IF EXISTS "influencer_audits_select_member" ON public.influencer_audits;
CREATE POLICY "influencer_audits_select_member"
ON public.influencer_audits FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.workspace_members m
    WHERE m.workspace_id = influencer_audits.workspace_id
      AND m.user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "influencer_audits_insert_member" ON public.influencer_audits;
CREATE POLICY "influencer_audits_insert_member"
ON public.influencer_audits FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.workspace_members m
    WHERE m.workspace_id = influencer_audits.workspace_id
      AND m.user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "influencer_audits_update_member" ON public.influencer_audits;
CREATE POLICY "influencer_audits_update_member"
ON public.influencer_audits FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.workspace_members m
    WHERE m.workspace_id = influencer_audits.workspace_id
      AND m.user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "influencer_audits_delete_member" ON public.influencer_audits;
CREATE POLICY "influencer_audits_delete_member"
ON public.influencer_audits FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.workspace_members m
    WHERE m.workspace_id = influencer_audits.workspace_id
      AND m.user_id = auth.uid()
  )
);

-- =====================================================================
-- PART 7: Comments
-- =====================================================================

COMMENT ON TABLE public.influencer_reels_metrics IS 
  'Stores individual Reels performance data for micro influencer audit analysis';

COMMENT ON TABLE public.influencer_audits IS 
  'Comprehensive audit records following the Micro Influencer Audit Checklist with Reels metrics';

COMMENT ON COLUMN public.influencers.reels_median_views IS 
  'Median views from last 12 Reels (more reliable than average)';

COMMENT ON COLUMN public.influencers.reels_views_to_followers_ratio IS 
  'Median views ÷ followers. Benchmark: >1.0 is strong, <0.3 is weak';

COMMENT ON COLUMN public.influencers.audit_overall_grade IS 
  'Overall audit grade: A (excellent), B (good), C (acceptable), D (poor), F (fail)';

COMMENT ON COLUMN public.influencers.estimated_cpv IS 
  'Estimated Cost Per View based on pricing and expected reach';

COMMENT ON COLUMN public.influencers.estimated_cpm IS 
  'Estimated Cost Per Mille (1000 views)';

COMMENT ON COLUMN public.influencers.estimated_cpe IS 
  'Estimated Cost Per Engagement (like, comment, share, save)';
