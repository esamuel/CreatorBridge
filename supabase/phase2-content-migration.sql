-- Phase 2: AI Content Generation Migration
-- Apply this in Supabase SQL Editor after Phase 1 migration
-- This adds tables for voice profiles, products, story arcs, and content scheduling

-- =============================================================================
-- VOICE PROFILES
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.influencer_voice_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  influencer_id UUID NOT NULL REFERENCES public.influencers(id) ON DELETE CASCADE,
  tone TEXT, -- casual, professional, humorous, inspirational, etc.
  vocabulary JSONB, -- array of common phrases and words
  emoji_usage TEXT, -- description of emoji patterns
  style_notes TEXT, -- unique characteristics
  sample_posts JSONB, -- array of reference posts used for analysis
  analyzed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(influencer_id)
);

CREATE INDEX IF NOT EXISTS voice_profiles_influencer_idx 
  ON public.influencer_voice_profiles(influencer_id);

-- =============================================================================
-- PRODUCTS CATALOG
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  category TEXT, -- beauty, fitness, tech, fashion, etc.
  target_audience JSONB, -- {age_range, gender, interests}
  affiliate_link TEXT,
  commission_rate DECIMAL(5,2), -- percentage
  image_url TEXT,
  price DECIMAL(10,2),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS products_category_idx 
  ON public.products(category);
  
CREATE INDEX IF NOT EXISTS products_active_idx 
  ON public.products(is_active) WHERE is_active = true;

-- =============================================================================
-- PRODUCT RECOMMENDATIONS
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.product_recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  influencer_id UUID NOT NULL REFERENCES public.influencers(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  compatibility_score DECIMAL(3,2) CHECK (compatibility_score >= 0 AND compatibility_score <= 1),
  reasoning TEXT, -- AI explanation of why this product matches
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(influencer_id, product_id)
);

CREATE INDEX IF NOT EXISTS product_recommendations_influencer_idx 
  ON public.product_recommendations(influencer_id);
  
CREATE INDEX IF NOT EXISTS product_recommendations_score_idx 
  ON public.product_recommendations(compatibility_score DESC);

-- =============================================================================
-- STORY ARCS
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.story_arcs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  influencer_id UUID NOT NULL REFERENCES public.influencers(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  theme TEXT, -- personal_journey, transformation, discovery, etc.
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'scheduled', 'published', 'archived')),
  created_by TEXT, -- 'ai' or user_id
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS story_arcs_influencer_idx 
  ON public.story_arcs(influencer_id);
  
CREATE INDEX IF NOT EXISTS story_arcs_status_idx 
  ON public.story_arcs(status);
  
CREATE INDEX IF NOT EXISTS story_arcs_product_idx 
  ON public.story_arcs(product_id);

-- =============================================================================
-- STORY ARC POSTS (7-day content)
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.story_arc_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  story_arc_id UUID NOT NULL REFERENCES public.story_arcs(id) ON DELETE CASCADE,
  day_number INTEGER NOT NULL CHECK (day_number >= 1 AND day_number <= 7),
  content TEXT NOT NULL,
  caption TEXT, -- optional caption/description
  platform TEXT, -- instagram, tiktok, youtube
  media_type TEXT, -- story, post, reel, short
  scheduled_at TIMESTAMPTZ,
  published_at TIMESTAMPTZ,
  performance_metrics JSONB, -- {views, likes, comments, shares, clicks}
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(story_arc_id, day_number)
);

CREATE INDEX IF NOT EXISTS story_arc_posts_arc_idx 
  ON public.story_arc_posts(story_arc_id);
  
CREATE INDEX IF NOT EXISTS story_arc_posts_scheduled_idx 
  ON public.story_arc_posts(scheduled_at) WHERE scheduled_at IS NOT NULL;

-- =============================================================================
-- CONTENT TEMPLATES
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.content_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT, -- niche category
  theme TEXT, -- story theme
  day_number INTEGER CHECK (day_number >= 1 AND day_number <= 7),
  template_text TEXT NOT NULL, -- template with placeholders
  variables JSONB, -- required variables for this template
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS content_templates_category_idx 
  ON public.content_templates(category);

-- =============================================================================
-- RLS POLICIES
-- =============================================================================

-- Voice Profiles
ALTER TABLE public.influencer_voice_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "voice_profiles_select_all" ON public.influencer_voice_profiles;
CREATE POLICY "voice_profiles_select_all"
  ON public.influencer_voice_profiles FOR SELECT
  TO authenticated
  USING (true);

-- Products
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "products_select_all" ON public.products;
CREATE POLICY "products_select_all"
  ON public.products FOR SELECT
  TO authenticated
  USING (true);

-- Product Recommendations
ALTER TABLE public.product_recommendations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "product_recommendations_select_all" ON public.product_recommendations;
CREATE POLICY "product_recommendations_select_all"
  ON public.product_recommendations FOR SELECT
  TO authenticated
  USING (true);

-- Story Arcs
ALTER TABLE public.story_arcs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "story_arcs_select_all" ON public.story_arcs;
CREATE POLICY "story_arcs_select_all"
  ON public.story_arcs FOR SELECT
  TO authenticated
  USING (true);

-- Story Arc Posts
ALTER TABLE public.story_arc_posts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "story_arc_posts_select_all" ON public.story_arc_posts;
CREATE POLICY "story_arc_posts_select_all"
  ON public.story_arc_posts FOR SELECT
  TO authenticated
  USING (true);

-- Content Templates
ALTER TABLE public.content_templates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "content_templates_select_all" ON public.content_templates;
CREATE POLICY "content_templates_select_all"
  ON public.content_templates FOR SELECT
  TO authenticated
  USING (true);

-- =============================================================================
-- SEED DATA: Sample Products
-- =============================================================================

INSERT INTO public.products (name, description, category, target_audience, affiliate_link, commission_rate, price, image_url) VALUES
  ('Glow Serum Pro', 'Advanced vitamin C serum for radiant skin', 'beauty', '{"age_range": "18-35", "gender": "female", "interests": ["skincare", "beauty"]}', 'https://example.com/aff/glow-serum', 15.00, 49.99, 'https://example.com/images/glow-serum.jpg'),
  ('FitTrack Scale', 'Smart body composition scale with app', 'fitness', '{"age_range": "25-45", "gender": "any", "interests": ["fitness", "health"]}', 'https://example.com/aff/fittrack', 20.00, 89.99, 'https://example.com/images/fittrack.jpg'),
  ('Protein Power Blend', 'Plant-based protein powder, chocolate flavor', 'nutrition', '{"age_range": "20-40", "gender": "any", "interests": ["fitness", "nutrition"]}', 'https://example.com/aff/protein', 25.00, 39.99, 'https://example.com/images/protein.jpg'),
  ('Yoga Mat Premium', 'Eco-friendly non-slip yoga mat', 'fitness', '{"age_range": "20-50", "gender": "any", "interests": ["yoga", "wellness"]}', 'https://example.com/aff/yoga-mat', 18.00, 59.99, 'https://example.com/images/yoga-mat.jpg'),
  ('LED Ring Light', 'Professional ring light for content creators', 'tech', '{"age_range": "18-35", "gender": "any", "interests": ["content creation", "photography"]}', 'https://example.com/aff/ring-light', 22.00, 79.99, 'https://example.com/images/ring-light.jpg')
ON CONFLICT DO NOTHING;

-- =============================================================================
-- SEED DATA: Content Templates
-- =============================================================================

INSERT INTO public.content_templates (name, category, theme, day_number, template_text, variables) VALUES
  ('Personal Struggle - Day 1', 'beauty', 'transformation', 1, 'You know that feeling when {problem}? I''ve been there... Let me tell you about my journey. {personal_story}', '["problem", "personal_story"]'),
  ('Discovery Moment - Day 3', 'beauty', 'transformation', 3, 'So I stumbled upon something that changed everything... {discovery_moment} I was skeptical at first, but {initial_reaction}', '["discovery_moment", "initial_reaction"]'),
  ('Product Introduction - Day 5', 'beauty', 'transformation', 5, 'Okay, so the secret? {product_name}. I know, I know - another product recommendation. But hear me out... {why_different}', '["product_name", "why_different"]'),
  ('Results & Proof - Day 6', 'beauty', 'transformation', 6, 'The results after {timeframe}? {results_description} Swipe to see the before/after! {authenticity_note}', '["timeframe", "results_description", "authenticity_note"]'),
  ('Call to Action - Day 7', 'beauty', 'transformation', 7, 'If you''re struggling with {problem} like I was, I''ve got a special link in my bio. {offer_details} {urgency}', '["problem", "offer_details", "urgency"]')
ON CONFLICT DO NOTHING;

-- =============================================================================
-- VERIFICATION QUERIES
-- =============================================================================

-- Check if migration was successful:
-- SELECT table_name FROM information_schema.tables 
-- WHERE table_name IN ('influencer_voice_profiles', 'products', 'story_arcs', 'story_arc_posts')
-- AND table_schema = 'public';

-- View sample products:
-- SELECT name, category, commission_rate FROM products WHERE is_active = true;
