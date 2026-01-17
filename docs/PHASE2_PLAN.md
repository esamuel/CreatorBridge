# Phase 2: AI Content Generation System

## Overview
Build an AI-powered content generation engine that creates personalized 7-day story arcs for influencers, matching their voice and style while promoting products authentically.

---

## Core Features

### 1. Voice & Tone Analysis
**Goal**: Clone the influencer's writing style and personality

**Components**:
- Analyze past posts for tone, vocabulary, emoji usage
- Identify signature phrases and communication patterns
- Create a "voice profile" for each influencer
- Store voice characteristics in database

**Database**:
```sql
CREATE TABLE influencer_voice_profiles (
  id UUID PRIMARY KEY,
  influencer_id UUID REFERENCES influencers(id),
  tone TEXT, -- casual, professional, humorous, etc.
  vocabulary JSONB, -- common phrases
  emoji_usage TEXT, -- frequency and patterns
  style_notes TEXT,
  sample_posts JSONB, -- reference posts
  analyzed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

### 2. 7-Day Story Arc Generator
**Goal**: Create a week-long narrative that builds trust before the product pitch

**Story Structure**:
- **Day 1-2**: Personal story/problem introduction
- **Day 3-4**: Journey/discovery phase
- **Day 5**: Solution reveal (product introduction)
- **Day 6**: Results/testimonial
- **Day 7**: Call-to-action with affiliate link

**Components**:
- Story arc template engine
- Product integration logic
- Authenticity scoring
- A/B testing variants

### 3. Product Recommendation Engine
**Goal**: Match products to influencers based on niche, audience, and authenticity

**Matching Criteria**:
- Influencer niche alignment
- Audience demographics
- Past content themes
- Engagement patterns
- Brand compatibility score

**Database**:
```sql
CREATE TABLE products (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  category TEXT,
  target_audience JSONB,
  affiliate_link TEXT,
  commission_rate DECIMAL(5,2),
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE product_recommendations (
  id UUID PRIMARY KEY,
  influencer_id UUID REFERENCES influencers(id),
  product_id UUID REFERENCES products(id),
  compatibility_score DECIMAL(3,2), -- 0-1
  reasoning TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

### 4. Content Calendar Integration
**Goal**: Schedule and manage the 7-day story arcs

**Features**:
- Auto-schedule posts across the week
- Optimal posting time suggestions
- Multi-platform support (Instagram Stories, TikTok, YouTube Shorts)
- Draft preview and editing

---

## Implementation Plan

### Step 1: Voice Analysis Service
**Files to Create**:
- `src/lib/ai/voice-analyzer.ts` - Analyze influencer's writing style
- `src/app/api/influencers/[id]/voice/route.ts` - API endpoint

**Features**:
- Fetch influencer's past posts
- Use Gemini to analyze tone, vocabulary, style
- Store voice profile in database
- Generate sample content in their voice

### Step 2: Story Arc Generator
**Files to Create**:
- `src/lib/content/story-arc-generator.ts` - Generate 7-day narratives
- `src/lib/content/templates.ts` - Story templates
- `src/app/api/content/generate-arc/route.ts` - API endpoint

**Features**:
- Template-based story generation
- Voice profile integration
- Product placement logic
- Authenticity validation

### Step 3: Product Catalog & Matching
**Files to Create**:
- `src/lib/products/matcher.ts` - Product recommendation engine
- `src/app/api/products/route.ts` - CRUD for products
- `src/app/api/products/recommend/route.ts` - Get recommendations

**Features**:
- Product database
- Niche-based matching
- Compatibility scoring
- Affiliate link management

### Step 4: Content Calendar UI
**Files to Create**:
- `src/app/app/content/page.tsx` - Content calendar page
- `src/components/StoryArcCard.tsx` - Story arc preview
- `src/components/ContentEditor.tsx` - Edit generated content

**Features**:
- Calendar view of scheduled content
- Story arc preview
- Edit and approve drafts
- Schedule posts

---

## Database Migration (Phase 2)

```sql
-- Voice Profiles
CREATE TABLE influencer_voice_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  influencer_id UUID NOT NULL REFERENCES influencers(id) ON DELETE CASCADE,
  tone TEXT,
  vocabulary JSONB,
  emoji_usage TEXT,
  style_notes TEXT,
  sample_posts JSONB,
  analyzed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Products
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  category TEXT,
  target_audience JSONB,
  affiliate_link TEXT,
  commission_rate DECIMAL(5,2),
  image_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Story Arcs
CREATE TABLE story_arcs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  influencer_id UUID NOT NULL REFERENCES influencers(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id),
  title TEXT NOT NULL,
  theme TEXT,
  status TEXT CHECK (status IN ('draft', 'approved', 'scheduled', 'published')),
  created_by TEXT, -- 'ai' or user_id
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Story Arc Posts (7 days)
CREATE TABLE story_arc_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  story_arc_id UUID NOT NULL REFERENCES story_arcs(id) ON DELETE CASCADE,
  day_number INTEGER NOT NULL CHECK (day_number >= 1 AND day_number <= 7),
  content TEXT NOT NULL,
  platform TEXT, -- instagram, tiktok, youtube
  scheduled_at TIMESTAMPTZ,
  published_at TIMESTAMPTZ,
  performance_metrics JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Product Recommendations
CREATE TABLE product_recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  influencer_id UUID NOT NULL REFERENCES influencers(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  compatibility_score DECIMAL(3,2) CHECK (compatibility_score >= 0 AND compatibility_score <= 1),
  reasoning TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX voice_profiles_influencer_idx ON influencer_voice_profiles(influencer_id);
CREATE INDEX story_arcs_influencer_idx ON story_arcs(influencer_id);
CREATE INDEX story_arcs_status_idx ON story_arcs(status);
CREATE INDEX story_arc_posts_arc_idx ON story_arc_posts(story_arc_id);
CREATE INDEX product_recommendations_influencer_idx ON product_recommendations(influencer_id);

-- RLS Policies
ALTER TABLE influencer_voice_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE story_arcs ENABLE ROW LEVEL SECURITY;
ALTER TABLE story_arc_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_recommendations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "voice_profiles_select_all" ON influencer_voice_profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "products_select_all" ON products FOR SELECT TO authenticated USING (true);
CREATE POLICY "story_arcs_select_all" ON story_arcs FOR SELECT TO authenticated USING (true);
CREATE POLICY "story_arc_posts_select_all" ON story_arc_posts FOR SELECT TO authenticated USING (true);
CREATE POLICY "product_recommendations_select_all" ON product_recommendations FOR SELECT TO authenticated USING (true);
```

---

## Success Metrics

### Phase 2 Goals:
- ✅ Analyze voice for 100+ influencers
- ✅ Generate 10+ story arcs
- ✅ Create product catalog (50+ products)
- ✅ Match products to influencers (80%+ compatibility)
- ✅ Build content calendar UI

### Quality Metrics:
- Voice authenticity score > 85%
- Story arc engagement prediction
- Product-influencer fit score
- Content approval rate

---

## Timeline

**Week 1**: Voice Analysis & Database
- Day 1-2: Database migration
- Day 3-4: Voice analyzer service
- Day 5: API endpoints

**Week 2**: Story Arc Generator
- Day 1-3: Template engine
- Day 4-5: Product integration
- Day 6-7: Testing & refinement

**Week 3**: Product Catalog & UI
- Day 1-2: Product database & API
- Day 3-5: Content calendar UI
- Day 6-7: Integration & polish

---

## Next Steps

1. **Create database migration** for Phase 2 tables
2. **Build voice analyzer** using Gemini API
3. **Create story arc templates** for different niches
4. **Seed product catalog** with initial products
5. **Build content calendar UI**

---

**Ready to start Phase 2?** 

Let's begin with:
1. Database migration
2. Voice analyzer service
3. First story arc template

Which would you like to tackle first?
