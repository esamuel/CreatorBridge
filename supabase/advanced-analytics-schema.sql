-- Advanced Analytics Tables for CreatorBridge
-- Run this in Supabase SQL Editor

-- 1. Historical follower tracking
CREATE TABLE IF NOT EXISTS follower_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  influencer_id UUID REFERENCES influencers(id) ON DELETE CASCADE,
  followers INTEGER NOT NULL,
  following INTEGER,
  posts INTEGER,
  engagement_rate DECIMAL(5,2),
  recorded_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create index for fast queries
CREATE INDEX IF NOT EXISTS idx_follower_history_influencer_date 
  ON follower_history(influencer_id, recorded_at DESC);

-- Create index for time-based queries
CREATE INDEX IF NOT EXISTS idx_follower_history_recorded_at 
  ON follower_history(recorded_at DESC);

-- 2. Fraud analysis cache
CREATE TABLE IF NOT EXISTS fraud_analysis (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  influencer_id UUID REFERENCES influencers(id) ON DELETE CASCADE,
  fake_followers_percentage DECIMAL(5,2),
  credibility_score DECIMAL(5,2),
  bot_comments_percentage DECIMAL(5,2),
  engagement_authenticity DECIMAL(5,2),
  flags JSONB DEFAULT '{}',
  analyzed_at TIMESTAMP NOT NULL,
  source VARCHAR(50) DEFAULT 'diy', -- 'hypeauditor', 'modash', 'diy'
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(influencer_id, source)
);

-- Create index for lookups
CREATE INDEX IF NOT EXISTS idx_fraud_analysis_influencer 
  ON fraud_analysis(influencer_id);

-- 3. Audience demographics cache
CREATE TABLE IF NOT EXISTS audience_demographics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  influencer_id UUID REFERENCES influencers(id) ON DELETE CASCADE,
  gender JSONB DEFAULT '{}', -- { female: 60, male: 38, unlisted: 2 }
  age_groups JSONB DEFAULT '{}', -- { "18-24": 45, "25-34": 35, ... }
  countries JSONB DEFAULT '[]', -- [{ code: "US", percentage: 45 }, ...]
  cities JSONB DEFAULT '[]',
  languages JSONB DEFAULT '[]',
  interests JSONB DEFAULT '[]',
  confidence VARCHAR(20) DEFAULT 'estimated', -- 'verified', 'estimated'
  analyzed_at TIMESTAMP NOT NULL,
  source VARCHAR(50) DEFAULT 'estimated', -- 'hypeauditor', 'modash', 'estimated'
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(influencer_id, source)
);

-- Create index for lookups
CREATE INDEX IF NOT EXISTS idx_audience_demographics_influencer 
  ON audience_demographics(influencer_id);

-- 4. Growth metrics (calculated from history)
CREATE OR REPLACE VIEW influencer_growth_metrics AS
SELECT 
  h1.influencer_id,
  h1.followers as current_followers,
  h30.followers as followers_30d_ago,
  h90.followers as followers_90d_ago,
  CASE 
    WHEN h30.followers > 0 THEN 
      ROUND(((h1.followers - h30.followers)::DECIMAL / h30.followers * 100), 2)
    ELSE 0 
  END as growth_30d_percentage,
  CASE 
    WHEN h90.followers > 0 THEN 
      ROUND(((h1.followers - h90.followers)::DECIMAL / h90.followers * 100), 2)
    ELSE 0 
  END as growth_90d_percentage,
  h1.followers - COALESCE(h30.followers, h1.followers) as followers_gained_30d,
  h1.followers - COALESCE(h90.followers, h1.followers) as followers_gained_90d
FROM (
  -- Latest record for each influencer
  SELECT DISTINCT ON (influencer_id) 
    influencer_id, followers, recorded_at
  FROM follower_history
  ORDER BY influencer_id, recorded_at DESC
) h1
LEFT JOIN LATERAL (
  -- Record from ~30 days ago
  SELECT followers
  FROM follower_history
  WHERE influencer_id = h1.influencer_id
    AND recorded_at <= h1.recorded_at - INTERVAL '30 days'
  ORDER BY recorded_at DESC
  LIMIT 1
) h30 ON true
LEFT JOIN LATERAL (
  -- Record from ~90 days ago
  SELECT followers
  FROM follower_history
  WHERE influencer_id = h1.influencer_id
    AND recorded_at <= h1.recorded_at - INTERVAL '90 days'
  ORDER BY recorded_at DESC
  LIMIT 1
) h90 ON true;

-- 5. Function to get follower history for an influencer
CREATE OR REPLACE FUNCTION get_follower_history(
  p_influencer_id UUID,
  p_days INTEGER DEFAULT 90
)
RETURNS TABLE (
  date DATE,
  followers INTEGER,
  growth INTEGER
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    recorded_at::DATE as date,
    followers,
    followers - LAG(followers) OVER (ORDER BY recorded_at) as growth
  FROM follower_history
  WHERE influencer_id = p_influencer_id
    AND recorded_at >= NOW() - (p_days || ' days')::INTERVAL
  ORDER BY recorded_at;
END;
$$ LANGUAGE plpgsql;

-- 6. Add RLS policies
ALTER TABLE follower_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE fraud_analysis ENABLE ROW LEVEL SECURITY;
ALTER TABLE audience_demographics ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to read
CREATE POLICY "Allow authenticated read follower_history" ON follower_history
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow authenticated read fraud_analysis" ON fraud_analysis
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow authenticated read audience_demographics" ON audience_demographics
  FOR SELECT TO authenticated USING (true);

-- Allow service role to insert/update
CREATE POLICY "Allow service role all follower_history" ON follower_history
  FOR ALL TO service_role USING (true);

CREATE POLICY "Allow service role all fraud_analysis" ON fraud_analysis
  FOR ALL TO service_role USING (true);

CREATE POLICY "Allow service role all audience_demographics" ON audience_demographics
  FOR ALL TO service_role USING (true);

-- Grant permissions
GRANT SELECT ON follower_history TO authenticated;
GRANT SELECT ON fraud_analysis TO authenticated;
GRANT SELECT ON audience_demographics TO authenticated;
GRANT SELECT ON influencer_growth_metrics TO authenticated;

GRANT ALL ON follower_history TO service_role;
GRANT ALL ON fraud_analysis TO service_role;
GRANT ALL ON audience_demographics TO service_role;

-- Success message
DO $$
BEGIN
  RAISE NOTICE '✅ Advanced analytics tables created successfully!';
  RAISE NOTICE '📊 Tables: follower_history, fraud_analysis, audience_demographics';
  RAISE NOTICE '📈 View: influencer_growth_metrics';
  RAISE NOTICE '🔧 Function: get_follower_history(influencer_id, days)';
END $$;
