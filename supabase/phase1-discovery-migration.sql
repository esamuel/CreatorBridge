-- Phase 1: Enhanced Discovery Engine Migration
-- Apply this in Supabase SQL Editor after running the main schema.sql
-- This adds new columns and tables for the AI-Driven Talent Agency features

-- =============================================================================
-- INFLUENCERS TABLE ENHANCEMENTS
-- =============================================================================

-- Add new columns for Phase 1 "Hidden Gem" discovery
ALTER TABLE public.influencers 
  ADD COLUMN IF NOT EXISTS has_commercial_links BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS sentiment_score DECIMAL(3,2) CHECK (sentiment_score >= 0 AND sentiment_score <= 1),
  ADD COLUMN IF NOT EXISTS follower_growth_30d INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS follower_growth_rate DECIMAL(5,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS last_follower_check_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS commercial_analysis_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS sentiment_analysis_at TIMESTAMPTZ;

-- Add indexes for new filter columns
CREATE INDEX IF NOT EXISTS influencers_has_commercial_links_idx 
  ON public.influencers(has_commercial_links);
  
CREATE INDEX IF NOT EXISTS influencers_sentiment_score_idx 
  ON public.influencers(sentiment_score) WHERE sentiment_score IS NOT NULL;
  
CREATE INDEX IF NOT EXISTS influencers_follower_growth_rate_idx 
  ON public.influencers(follower_growth_rate);

-- =============================================================================
-- COMMENT SENTIMENT TRACKING
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.comment_sentiment (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  influencer_id UUID NOT NULL REFERENCES public.influencers(id) ON DELETE CASCADE,
  platform public.influencer_platform NOT NULL,
  post_id TEXT, -- platform-specific post ID
  comment_text TEXT NOT NULL,
  sentiment TEXT NOT NULL CHECK (sentiment IN ('buying_intent', 'positive', 'neutral', 'negative')),
  confidence DECIMAL(3,2) CHECK (confidence >= 0 AND confidence <= 1),
  analyzed_by TEXT DEFAULT 'gemini', -- AI provider used
  analyzed_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS comment_sentiment_influencer_id_idx 
  ON public.comment_sentiment(influencer_id);
  
CREATE INDEX IF NOT EXISTS comment_sentiment_sentiment_idx 
  ON public.comment_sentiment(sentiment);
  
CREATE INDEX IF NOT EXISTS comment_sentiment_analyzed_at_idx 
  ON public.comment_sentiment(analyzed_at);

-- =============================================================================
-- FOLLOWER HISTORY TRACKING (for growth velocity)
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.follower_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  influencer_id UUID NOT NULL REFERENCES public.influencers(id) ON DELETE CASCADE,
  followers INTEGER NOT NULL,
  following INTEGER,
  posts_count INTEGER,
  engagement_rate DECIMAL(5,2),
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS follower_history_influencer_id_idx 
  ON public.follower_history(influencer_id);
  
CREATE INDEX IF NOT EXISTS follower_history_recorded_at_idx 
  ON public.follower_history(recorded_at);

-- Note: We'll prevent duplicate daily snapshots at the application level
-- to avoid PostgreSQL immutability issues with date functions in indexes

-- =============================================================================
-- COMMERCIAL ACTIVITY LOG
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.commercial_activity (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  influencer_id UUID NOT NULL REFERENCES public.influencers(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL CHECK (activity_type IN ('link_in_bio', 'sponsored_post', 'affiliate_link', 'shop_link', 'paid_partnership')),
  detected_in TEXT, -- 'bio', 'post', 'story'
  evidence TEXT, -- the actual text/link found
  detected_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS commercial_activity_influencer_id_idx 
  ON public.commercial_activity(influencer_id);
  
CREATE INDEX IF NOT EXISTS commercial_activity_type_idx 
  ON public.commercial_activity(activity_type);

-- =============================================================================
-- RLS POLICIES FOR NEW TABLES
-- =============================================================================

-- Comment sentiment: Everyone can read
ALTER TABLE public.comment_sentiment ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "comment_sentiment_select_all" ON public.comment_sentiment;
CREATE POLICY "comment_sentiment_select_all"
  ON public.comment_sentiment FOR SELECT
  TO authenticated
  USING (true);

-- Follower history: Everyone can read
ALTER TABLE public.follower_history ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "follower_history_select_all" ON public.follower_history;
CREATE POLICY "follower_history_select_all"
  ON public.follower_history FOR SELECT
  TO authenticated
  USING (true);

-- Commercial activity: Everyone can read
ALTER TABLE public.commercial_activity ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "commercial_activity_select_all" ON public.commercial_activity;
CREATE POLICY "commercial_activity_select_all"
  ON public.commercial_activity FOR SELECT
  TO authenticated
  USING (true);

-- =============================================================================
-- HELPER FUNCTION: Calculate Growth Rate
-- =============================================================================

CREATE OR REPLACE FUNCTION public.calculate_follower_growth_30d(p_influencer_id UUID)
RETURNS TABLE (
  growth_count INTEGER,
  growth_rate DECIMAL(5,2),
  current_followers INTEGER,
  previous_followers INTEGER
)
LANGUAGE plpgsql
AS $$
DECLARE
  v_current_followers INTEGER;
  v_previous_followers INTEGER;
  v_growth_count INTEGER;
  v_growth_rate DECIMAL(5,2);
BEGIN
  -- Get current follower count
  SELECT followers INTO v_current_followers
  FROM public.influencers
  WHERE id = p_influencer_id;

  -- Get follower count from 30 days ago
  SELECT fh.followers INTO v_previous_followers
  FROM public.follower_history fh
  WHERE fh.influencer_id = p_influencer_id
    AND fh.recorded_at <= now() - INTERVAL '30 days'
  ORDER BY fh.recorded_at DESC
  LIMIT 1;

  -- Calculate growth if we have historical data
  IF v_previous_followers IS NOT NULL AND v_previous_followers > 0 THEN
    v_growth_count := v_current_followers - v_previous_followers;
    v_growth_rate := (v_growth_count::DECIMAL / v_previous_followers) * 100;
  ELSE
    v_growth_count := 0;
    v_growth_rate := 0;
  END IF;

  RETURN QUERY SELECT v_growth_count, v_growth_rate, v_current_followers, v_previous_followers;
END;
$$;

-- =============================================================================
-- VERIFICATION QUERIES
-- =============================================================================

-- Check if migration was successful:
-- SELECT column_name, data_type FROM information_schema.columns 
-- WHERE table_name = 'influencers' AND column_name IN ('has_commercial_links', 'sentiment_score', 'follower_growth_30d');

-- Test growth calculation:
-- SELECT * FROM calculate_follower_growth_30d('YOUR_INFLUENCER_ID_HERE');
