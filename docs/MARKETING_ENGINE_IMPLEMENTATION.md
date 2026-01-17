# AI Marketing Engine Implementation Plan

## Overview
Build an integrated AI-powered marketing engine that helps CreatorBridge generate product ideas and launch content for influencers, with a 70/30 revenue split model.

## Business Model
- **CreatorBridge**: Provides AI-generated products + content, keeps 30% of revenue
- **Creator**: Posts content, engages audience, keeps 70% of revenue
- **Future**: Monthly subscription option for unlimited campaigns

## Architecture

### Database Schema

#### 1. Creator Products Table
```sql
CREATE TABLE creator_products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  influencer_id UUID REFERENCES influencers(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES campaigns(id) ON DELETE SET NULL,
  
  -- Product details
  product_name TEXT NOT NULL,
  product_type TEXT NOT NULL, -- 'digital_course', 'ebook', 'coaching', 'membership', 'physical_product'
  product_description TEXT,
  product_outline JSONB NOT NULL, -- Full product structure (modules, deliverables, etc.)
  
  -- AI analysis data
  audience_analysis JSONB NOT NULL, -- Target demographics, pain points, desires
  confidence_score INTEGER, -- 0-100, AI confidence in product-market fit
  revenue_projection_min DECIMAL,
  revenue_projection_max DECIMAL,
  
  -- Pricing strategy
  pricing_tiers JSONB, -- Array of pricing options
  
  -- Status
  status TEXT DEFAULT 'draft', -- 'draft', 'proposed', 'in_development', 'launched', 'archived'
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### 2. Content Sequences Table
```sql
CREATE TABLE content_sequences (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES creator_products(id) ON DELETE CASCADE,
  influencer_id UUID REFERENCES influencers(id) ON DELETE CASCADE,
  
  -- Sequence details
  sequence_type TEXT NOT NULL, -- 'launch', 'teaser', 'evergreen', 'validation'
  duration_days INTEGER NOT NULL, -- 7, 14, 30
  
  -- Generated content
  content_items JSONB NOT NULL, -- Array of daily posts with copy, images, timing
  strategy_overview JSONB, -- Days 1-3: teaser, Days 4-7: value, etc.
  
  -- Performance predictions
  predicted_reach_min INTEGER,
  predicted_reach_max INTEGER,
  predicted_engagement_rate DECIMAL,
  predicted_conversion_rate DECIMAL,
  
  -- Status
  status TEXT DEFAULT 'draft', -- 'draft', 'scheduled', 'active', 'completed'
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### 3. Partnership Proposals Table
```sql
CREATE TABLE partnership_proposals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  influencer_id UUID REFERENCES influencers(id) ON DELETE CASCADE,
  product_id UUID REFERENCES creator_products(id) ON DELETE CASCADE,
  content_sequence_id UUID REFERENCES content_sequences(id) ON DELETE SET NULL,
  
  -- Proposal content
  subject_line TEXT NOT NULL,
  email_body TEXT NOT NULL,
  attachments JSONB, -- Array of file URLs/paths
  
  -- Deal terms
  revenue_split_creator INTEGER DEFAULT 70, -- Percentage
  revenue_split_platform INTEGER DEFAULT 30, -- Percentage
  upfront_payment DECIMAL DEFAULT 0,
  contract_length TEXT DEFAULT 'single_campaign',
  exclusivity BOOLEAN DEFAULT false,
  
  -- Tracking
  status TEXT DEFAULT 'draft', -- 'draft', 'sent', 'opened', 'negotiating', 'accepted', 'rejected'
  sent_at TIMESTAMP,
  opened_at TIMESTAMP,
  responded_at TIMESTAMP,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### 4. Negotiation Messages Table
```sql
CREATE TABLE negotiation_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  proposal_id UUID REFERENCES partnership_proposals(id) ON DELETE CASCADE,
  
  -- Message details
  sender_type TEXT NOT NULL, -- 'platform' or 'creator'
  sender_id UUID, -- User ID if platform, influencer ID if creator
  message TEXT NOT NULL,
  attachments JSONB,
  
  -- Deal updates (if counter-offer)
  updated_terms JSONB,
  is_counter_offer BOOLEAN DEFAULT false,
  
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### 5. Partnership Contracts Table
```sql
CREATE TABLE partnership_contracts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  proposal_id UUID REFERENCES partnership_proposals(id) ON DELETE CASCADE,
  product_id UUID REFERENCES creator_products(id) ON DELETE CASCADE,
  influencer_id UUID REFERENCES influencers(id) ON DELETE CASCADE,
  
  -- Final terms
  revenue_split_creator INTEGER NOT NULL,
  revenue_split_platform INTEGER NOT NULL,
  upfront_payment DECIMAL DEFAULT 0,
  contract_terms TEXT, -- Full legal text
  
  -- Signatures
  platform_signed_at TIMESTAMP,
  creator_signed_at TIMESTAMP,
  platform_signature TEXT,
  creator_signature TEXT,
  
  -- Revenue tracking
  total_revenue DECIMAL DEFAULT 0,
  creator_earnings DECIMAL DEFAULT 0,
  platform_earnings DECIMAL DEFAULT 0,
  last_payout_at TIMESTAMP,
  
  -- Status
  status TEXT DEFAULT 'pending', -- 'pending', 'active', 'completed', 'terminated'
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### 6. Campaign Performance Metrics Table
```sql
CREATE TABLE campaign_performance_metrics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  contract_id UUID REFERENCES partnership_contracts(id) ON DELETE CASCADE,
  content_sequence_id UUID REFERENCES content_sequences(id) ON DELETE CASCADE,
  
  -- Daily metrics
  date DATE NOT NULL,
  day_number INTEGER, -- Day 1, Day 2, etc.
  
  -- Engagement metrics
  reach INTEGER DEFAULT 0,
  impressions INTEGER DEFAULT 0,
  engagement_count INTEGER DEFAULT 0,
  engagement_rate DECIMAL,
  
  -- Conversion metrics
  clicks INTEGER DEFAULT 0,
  conversions INTEGER DEFAULT 0,
  conversion_rate DECIMAL,
  revenue DECIMAL DEFAULT 0,
  
  -- Content performance
  content_item_id TEXT, -- Reference to specific post in content_items JSONB
  platform TEXT, -- 'instagram', 'youtube', 'tiktok'
  
  created_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(contract_id, date, content_item_id)
);
```

---

## Implementation Phases

### Phase 1: Database & Core Services (Week 1)
**Goal**: Set up database schema and AI service foundation

**Tasks**:
1. Create database migration with all tables
2. Build AI Product Creator service
3. Build AI Content Generator service
4. Create API routes for CRUD operations

**Deliverables**:
- ✅ Database schema deployed
- ✅ AI services functional
- ✅ API endpoints tested

---

### Phase 2: Product Creator UI (Week 2)
**Goal**: Build the product generation workflow

**Tasks**:
1. Marketing Engine dashboard page
2. Product Creator wizard (5 steps)
3. Product outline detail view
4. Integration with influencer profiles

**Deliverables**:
- ✅ Users can generate product ideas for creators
- ✅ View detailed product outlines
- ✅ Edit and refine products

---

### Phase 3: Content Generator UI (Week 2)
**Goal**: Build the content generation workflow

**Tasks**:
1. Content Generator interface
2. Content preview/editing
3. Content calendar integration
4. Export functionality

**Deliverables**:
- ✅ Generate 14-day content sequences
- ✅ Preview and edit content
- ✅ Schedule to calendar

---

### Phase 4: Outreach & Negotiation (Week 3)
**Goal**: Build proposal and deal negotiation system

**Tasks**:
1. Proposal builder UI
2. Email sending system
3. Negotiation chat interface
4. Deal terms configuration

**Deliverables**:
- ✅ Send proposals to creators
- ✅ Track proposal status
- ✅ Negotiate terms via chat
- ✅ Finalize deals

---

### Phase 5: Contract & Revenue Tracking (Week 4)
**Goal**: Build contract generation and revenue management

**Tasks**:
1. Contract generator
2. E-signature integration
3. Revenue tracking dashboard
4. Payment splitting system

**Deliverables**:
- ✅ Auto-generate contracts
- ✅ Digital signatures
- ✅ Track revenue and splits
- ✅ Payout management

---

### Phase 6: Performance Analytics (Week 4)
**Goal**: Build comprehensive analytics dashboard

**Tasks**:
1. Performance metrics collection
2. Analytics dashboard
3. AI insights generation
4. Optimization suggestions

**Deliverables**:
- ✅ Real-time performance tracking
- ✅ AI-powered insights
- ✅ Product iteration suggestions
- ✅ ROI reporting

---

## Technical Stack

### AI Services
- **Gemini AI**: Product generation, content creation, audience analysis
- **Voice Analysis**: Use existing CreatorBridge voice profiling
- **Image Generation**: Generate content visuals

### Backend
- **Next.js API Routes**: RESTful endpoints
- **Supabase**: Database and real-time subscriptions
- **Edge Functions**: AI processing, webhooks

### Frontend
- **React/Next.js**: UI components
- **TailwindCSS**: Styling
- **Recharts**: Analytics visualizations
- **React DnD**: Drag-and-drop content editing

### Integrations
- **Email**: SendGrid or Resend for proposals
- **Payments**: Stripe Connect for revenue splitting
- **E-Signature**: DocuSign or HelloSign
- **File Storage**: Supabase Storage for attachments

---

## API Endpoints Structure

### Product Creator
```
POST   /api/marketing-engine/products/generate
GET    /api/marketing-engine/products/:id
PUT    /api/marketing-engine/products/:id
DELETE /api/marketing-engine/products/:id
GET    /api/marketing-engine/products/influencer/:influencerId
```

### Content Generator
```
POST   /api/marketing-engine/content/generate
GET    /api/marketing-engine/content/:id
PUT    /api/marketing-engine/content/:id
DELETE /api/marketing-engine/content/:id
POST   /api/marketing-engine/content/:id/export
```

### Proposals
```
POST   /api/marketing-engine/proposals/create
GET    /api/marketing-engine/proposals/:id
PUT    /api/marketing-engine/proposals/:id
POST   /api/marketing-engine/proposals/:id/send
GET    /api/marketing-engine/proposals/influencer/:influencerId
```

### Negotiations
```
POST   /api/marketing-engine/negotiations/:proposalId/message
GET    /api/marketing-engine/negotiations/:proposalId/messages
PUT    /api/marketing-engine/negotiations/:proposalId/terms
POST   /api/marketing-engine/negotiations/:proposalId/accept
POST   /api/marketing-engine/negotiations/:proposalId/reject
```

### Contracts
```
POST   /api/marketing-engine/contracts/generate
GET    /api/marketing-engine/contracts/:id
POST   /api/marketing-engine/contracts/:id/sign
GET    /api/marketing-engine/contracts/:id/revenue
PUT    /api/marketing-engine/contracts/:id/revenue
```

### Analytics
```
GET    /api/marketing-engine/analytics/:contractId
POST   /api/marketing-engine/analytics/:contractId/metrics
GET    /api/marketing-engine/analytics/:contractId/insights
```

---

## File Structure

```
/app
  /marketing-engine
    /page.tsx                    # Dashboard
    /products
      /new/page.tsx              # Product Creator wizard
      /[id]/page.tsx             # Product detail
    /content
      /[id]/page.tsx             # Content Generator
    /proposals
      /[id]/page.tsx             # Proposal builder
    /negotiations
      /[id]/page.tsx             # Negotiation chat
    /contracts
      /[id]/page.tsx             # Contract view
    /analytics
      /[id]/page.tsx             # Performance dashboard

/components
  /marketing-engine
    /ProductCreator.tsx
    /ContentGenerator.tsx
    /ProposalBuilder.tsx
    /NegotiationChat.tsx
    /RevenueTracker.tsx
    /PerformanceDashboard.tsx

/services
  /ai
    /product-creator.ts          # AI product generation
    /content-generator.ts        # AI content generation
    /audience-analyzer.ts        # Audience insights
  /marketing-engine
    /proposal-service.ts
    /contract-service.ts
    /revenue-service.ts

/lib
  /marketing-engine
    /types.ts                    # TypeScript interfaces
    /utils.ts                    # Helper functions
```

---

## Next Steps

1. **Create database migration** with all tables
2. **Build AI Product Creator service** (audience analysis → product ideas)
3. **Build AI Content Generator service** (product → content sequence)
4. **Create API routes** for all operations
5. **Build UI components** starting with dashboard

Ready to start? Let's begin with Phase 1! 🚀
