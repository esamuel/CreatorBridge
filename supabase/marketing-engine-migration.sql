-- Marketing Engine Database Migration
-- Phase 1: Core Tables for AI Product Creator & Content Generator

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- 1. CREATOR PRODUCTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS creator_products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  influencer_id UUID REFERENCES influencers(id) ON DELETE CASCADE,
  campaign_id UUID, -- Optional: link to campaigns table when it exists
  
  -- Product details
  product_name TEXT NOT NULL,
  product_type TEXT NOT NULL CHECK (product_type IN (
    'digital_course', 
    'ebook', 
    'coaching', 
    'membership', 
    'physical_product',
    'workshop',
    'template_pack',
    'community_access'
  )),
  product_description TEXT,
  product_outline JSONB NOT NULL DEFAULT '{}',
  
  -- AI analysis data
  audience_analysis JSONB NOT NULL DEFAULT '{}',
  confidence_score INTEGER CHECK (confidence_score >= 0 AND confidence_score <= 100),
  revenue_projection_min DECIMAL(10, 2),
  revenue_projection_max DECIMAL(10, 2),
  
  -- Pricing strategy
  pricing_tiers JSONB DEFAULT '[]',
  
  -- Status
  status TEXT DEFAULT 'draft' CHECK (status IN (
    'draft', 
    'proposed', 
    'in_development', 
    'launched', 
    'archived'
  )),
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_creator_products_influencer ON creator_products(influencer_id);
CREATE INDEX IF NOT EXISTS idx_creator_products_status ON creator_products(status);
CREATE INDEX IF NOT EXISTS idx_creator_products_campaign ON creator_products(campaign_id);

-- =====================================================
-- 2. CONTENT SEQUENCES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS content_sequences (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES creator_products(id) ON DELETE CASCADE,
  influencer_id UUID REFERENCES influencers(id) ON DELETE CASCADE,
  
  -- Sequence details
  sequence_type TEXT NOT NULL CHECK (sequence_type IN (
    'launch', 
    'teaser', 
    'evergreen', 
    'validation',
    'upsell',
    'testimonial'
  )),
  duration_days INTEGER NOT NULL CHECK (duration_days > 0),
  
  -- Generated content
  content_items JSONB NOT NULL DEFAULT '[]',
  strategy_overview JSONB DEFAULT '{}',
  
  -- Performance predictions
  predicted_reach_min INTEGER,
  predicted_reach_max INTEGER,
  predicted_engagement_rate DECIMAL(5, 2),
  predicted_conversion_rate DECIMAL(5, 2),
  
  -- Status
  status TEXT DEFAULT 'draft' CHECK (status IN (
    'draft', 
    'scheduled', 
    'active', 
    'completed',
    'paused'
  )),
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_content_sequences_product ON content_sequences(product_id);
CREATE INDEX IF NOT EXISTS idx_content_sequences_influencer ON content_sequences(influencer_id);
CREATE INDEX IF NOT EXISTS idx_content_sequences_status ON content_sequences(status);

-- =====================================================
-- 3. PARTNERSHIP PROPOSALS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS partnership_proposals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  influencer_id UUID REFERENCES influencers(id) ON DELETE CASCADE,
  product_id UUID REFERENCES creator_products(id) ON DELETE CASCADE,
  content_sequence_id UUID REFERENCES content_sequences(id) ON DELETE SET NULL,
  
  -- Proposal content
  subject_line TEXT NOT NULL,
  email_body TEXT NOT NULL,
  attachments JSONB DEFAULT '[]',
  
  -- Deal terms
  revenue_split_creator INTEGER DEFAULT 70 CHECK (revenue_split_creator >= 0 AND revenue_split_creator <= 100),
  revenue_split_platform INTEGER DEFAULT 30 CHECK (revenue_split_platform >= 0 AND revenue_split_platform <= 100),
  upfront_payment DECIMAL(10, 2) DEFAULT 0,
  contract_length TEXT DEFAULT 'single_campaign',
  exclusivity BOOLEAN DEFAULT false,
  
  -- Tracking
  status TEXT DEFAULT 'draft' CHECK (status IN (
    'draft', 
    'sent', 
    'opened', 
    'negotiating', 
    'accepted', 
    'rejected',
    'expired'
  )),
  sent_at TIMESTAMP,
  opened_at TIMESTAMP,
  responded_at TIMESTAMP,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  -- Ensure revenue splits add up to 100
  CONSTRAINT valid_revenue_split CHECK (revenue_split_creator + revenue_split_platform = 100)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_partnership_proposals_influencer ON partnership_proposals(influencer_id);
CREATE INDEX IF NOT EXISTS idx_partnership_proposals_product ON partnership_proposals(product_id);
CREATE INDEX IF NOT EXISTS idx_partnership_proposals_status ON partnership_proposals(status);

-- =====================================================
-- 4. NEGOTIATION MESSAGES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS negotiation_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  proposal_id UUID REFERENCES partnership_proposals(id) ON DELETE CASCADE,
  
  -- Message details
  sender_type TEXT NOT NULL CHECK (sender_type IN ('platform', 'creator')),
  sender_id UUID, -- User ID if platform, influencer ID if creator
  message TEXT NOT NULL,
  attachments JSONB DEFAULT '[]',
  
  -- Deal updates (if counter-offer)
  updated_terms JSONB,
  is_counter_offer BOOLEAN DEFAULT false,
  
  created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_negotiation_messages_proposal ON negotiation_messages(proposal_id);
CREATE INDEX IF NOT EXISTS idx_negotiation_messages_created ON negotiation_messages(created_at DESC);

-- =====================================================
-- 5. PARTNERSHIP CONTRACTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS partnership_contracts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  proposal_id UUID REFERENCES partnership_proposals(id) ON DELETE CASCADE,
  product_id UUID REFERENCES creator_products(id) ON DELETE CASCADE,
  influencer_id UUID REFERENCES influencers(id) ON DELETE CASCADE,
  
  -- Final terms
  revenue_split_creator INTEGER NOT NULL CHECK (revenue_split_creator >= 0 AND revenue_split_creator <= 100),
  revenue_split_platform INTEGER NOT NULL CHECK (revenue_split_platform >= 0 AND revenue_split_platform <= 100),
  upfront_payment DECIMAL(10, 2) DEFAULT 0,
  contract_terms TEXT,
  
  -- Signatures
  platform_signed_at TIMESTAMP,
  creator_signed_at TIMESTAMP,
  platform_signature TEXT,
  creator_signature TEXT,
  
  -- Revenue tracking
  total_revenue DECIMAL(10, 2) DEFAULT 0,
  creator_earnings DECIMAL(10, 2) DEFAULT 0,
  platform_earnings DECIMAL(10, 2) DEFAULT 0,
  last_payout_at TIMESTAMP,
  
  -- Status
  status TEXT DEFAULT 'pending' CHECK (status IN (
    'pending', 
    'active', 
    'completed', 
    'terminated'
  )),
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  -- Ensure revenue splits add up to 100
  CONSTRAINT valid_contract_split CHECK (revenue_split_creator + revenue_split_platform = 100)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_partnership_contracts_influencer ON partnership_contracts(influencer_id);
CREATE INDEX IF NOT EXISTS idx_partnership_contracts_product ON partnership_contracts(product_id);
CREATE INDEX IF NOT EXISTS idx_partnership_contracts_status ON partnership_contracts(status);

-- =====================================================
-- 6. CAMPAIGN PERFORMANCE METRICS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS campaign_performance_metrics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  contract_id UUID REFERENCES partnership_contracts(id) ON DELETE CASCADE,
  content_sequence_id UUID REFERENCES content_sequences(id) ON DELETE CASCADE,
  
  -- Daily metrics
  date DATE NOT NULL,
  day_number INTEGER,
  
  -- Engagement metrics
  reach INTEGER DEFAULT 0,
  impressions INTEGER DEFAULT 0,
  engagement_count INTEGER DEFAULT 0,
  engagement_rate DECIMAL(5, 2),
  
  -- Conversion metrics
  clicks INTEGER DEFAULT 0,
  conversions INTEGER DEFAULT 0,
  conversion_rate DECIMAL(5, 2),
  revenue DECIMAL(10, 2) DEFAULT 0,
  
  -- Content performance
  content_item_id TEXT,
  platform TEXT CHECK (platform IN ('instagram', 'youtube', 'tiktok', 'twitter', 'facebook')),
  
  created_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(contract_id, date, content_item_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_performance_metrics_contract ON campaign_performance_metrics(contract_id);
CREATE INDEX IF NOT EXISTS idx_performance_metrics_date ON campaign_performance_metrics(date DESC);
CREATE INDEX IF NOT EXISTS idx_performance_metrics_sequence ON campaign_performance_metrics(content_sequence_id);

-- =====================================================
-- TRIGGERS FOR UPDATED_AT
-- =====================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to tables with updated_at
CREATE TRIGGER update_creator_products_updated_at BEFORE UPDATE ON creator_products
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_content_sequences_updated_at BEFORE UPDATE ON content_sequences
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_partnership_proposals_updated_at BEFORE UPDATE ON partnership_proposals
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_partnership_contracts_updated_at BEFORE UPDATE ON partnership_contracts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE creator_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_sequences ENABLE ROW LEVEL SECURITY;
ALTER TABLE partnership_proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE negotiation_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE partnership_contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_performance_metrics ENABLE ROW LEVEL SECURITY;

-- For now, allow authenticated users to access all data
-- TODO: Refine these policies based on user roles

CREATE POLICY "Allow authenticated users to view creator_products"
  ON creator_products FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated users to insert creator_products"
  ON creator_products FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update creator_products"
  ON creator_products FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated users to delete creator_products"
  ON creator_products FOR DELETE
  TO authenticated
  USING (true);

-- Similar policies for other tables
CREATE POLICY "Allow authenticated users full access to content_sequences"
  ON content_sequences FOR ALL
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated users full access to partnership_proposals"
  ON partnership_proposals FOR ALL
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated users full access to negotiation_messages"
  ON negotiation_messages FOR ALL
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated users full access to partnership_contracts"
  ON partnership_contracts FOR ALL
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated users full access to campaign_performance_metrics"
  ON campaign_performance_metrics FOR ALL
  TO authenticated
  USING (true);

-- =====================================================
-- COMMENTS FOR DOCUMENTATION
-- =====================================================

COMMENT ON TABLE creator_products IS 'AI-generated product ideas and outlines for influencers';
COMMENT ON TABLE content_sequences IS 'AI-generated marketing content sequences (14-day launches, etc.)';
COMMENT ON TABLE partnership_proposals IS 'Proposals sent to creators with product ideas and revenue split terms';
COMMENT ON TABLE negotiation_messages IS 'Chat messages between platform and creators during deal negotiation';
COMMENT ON TABLE partnership_contracts IS 'Finalized partnership agreements with signatures and revenue tracking';
COMMENT ON TABLE campaign_performance_metrics IS 'Daily performance metrics for active campaigns';
