# Micro Influencer Audit System - Architecture Diagram

## System Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                    MICRO INFLUENCER AUDIT SYSTEM                     │
│                         (CreatorBridge)                              │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                          DATA LAYER                                  │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ influencers (EXTENDED)                                        │  │
│  ├──────────────────────────────────────────────────────────────┤  │
│  │ • Basic Info (username, bio, avatar)                          │  │
│  │ • Metrics (followers, engagement_rate)                        │  │
│  │ ┌──────────────────────────────────────────────────────────┐ │  │
│  │ │ NEW: Reels Performance (12 columns)                       │ │  │
│  │ │ • reels_median_views                                      │ │  │
│  │ │ • reels_views_to_followers_ratio                          │ │  │
│  │ │ • reels_engagement_rate                                   │ │  │
│  │ │ • reels_save_rate, reels_share_rate                       │ │  │
│  │ │ • reels_retention_25pct/50pct/100pct                      │ │  │
│  │ │ • reels_non_follower_reach_pct                            │ │  │
│  │ └──────────────────────────────────────────────────────────┘ │  │
│  │ ┌──────────────────────────────────────────────────────────┐ │  │
│  │ │ NEW: Audit Scores (8 columns)                             │ │  │
│  │ │ • audit_brand_fit_score (0-100)                           │ │  │
│  │ │ • audit_safety_score (0-100)                              │ │  │
│  │ │ • audit_authenticity_score (0-100)                        │ │  │
│  │ │ • audit_growth_stability_score (0-100)                    │ │  │
│  │ │ • audit_overall_grade (A/B/C/D/F)                         │ │  │
│  │ │ • audit_notes, audit_risk_flags                           │ │  │
│  │ └──────────────────────────────────────────────────────────┘ │  │
│  │ ┌──────────────────────────────────────────────────────────┐ │  │
│  │ │ NEW: Collaboration (5 columns)                            │ │  │
│  │ │ • collaboration_readiness_score                           │ │  │
│  │ │ • past_brand_collabs (JSONB)                              │ │  │
│  │ │ • deliverables_proposed, media_kit_url                    │ │  │
│  │ └──────────────────────────────────────────────────────────┘ │  │
│  │ ┌──────────────────────────────────────────────────────────┐ │  │
│  │ │ NEW: ROI Metrics (5 columns)                              │ │  │
│  │ │ • estimated_cpv, estimated_cpm, estimated_cpe             │ │  │
│  │ │ • pricing_rate, pricing_currency                          │ │  │
│  │ └──────────────────────────────────────────────────────────┘ │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                       │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ influencer_reels_metrics (NEW TABLE)                          │  │
│  ├──────────────────────────────────────────────────────────────┤  │
│  │ • reel_url, reel_external_id, reel_title                      │  │
│  │ • Core: views, reach, likes, comments, shares, saves          │  │
│  │ • Retention: retention_data (25%, 50%, 75%, 100%)             │  │
│  │ • Discovery: profile_visits, non_follower_reach               │  │
│  │ • Velocity: views_24h, views_48h                              │  │
│  │ • Content: duration_seconds, content_type, hook_quality       │  │
│  │                                                                │  │
│  │ ┌────────────────────────────────────────────────────────┐   │  │
│  │ │ TRIGGER: update_influencer_reels_summary               │   │  │
│  │ │ On INSERT/UPDATE → Auto-update influencer summary      │   │  │
│  │ └────────────────────────────────────────────────────────┘   │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                       │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ influencer_audits (NEW TABLE)                                 │  │
│  ├──────────────────────────────────────────────────────────────┤  │
│  │ • profile_snapshot (JSONB)                                    │  │
│  │ • brand_fit_safety (JSONB)                                    │  │
│  │ • audience_quality (JSONB)                                    │  │
│  │ • reels_metrics_summary (JSONB)                               │  │
│  │ • growth_stability (JSONB)                                    │  │
│  │ • risk_flags (JSONB array)                                    │  │
│  │ • pricing_roi (JSONB)                                         │  │
│  │ • collaboration_readiness (JSONB)                             │  │
│  │ • overall_grade (A/B/C/D/F)                                   │  │
│  │ • go_no_go (go/no-go/test)                                    │  │
│  │ • test_plan (JSONB)                                           │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                       │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                        BUSINESS LOGIC LAYER                          │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ calculate_reels_metrics_summary(influencer_id)                │  │
│  ├──────────────────────────────────────────────────────────────┤  │
│  │ INPUT:  influencer_id (uuid)                                  │  │
│  │ LOGIC:  • Get last 12 Reels                                   │  │
│  │         • Calculate median views                              │  │
│  │         • Calculate avg engagement/save/share rates           │  │
│  │ OUTPUT: JSONB {                                               │  │
│  │           median_views,                                       │  │
│  │           views_to_followers_ratio,                           │  │
│  │           engagement_rate,                                    │  │
│  │           save_rate, share_rate, comment_rate                 │  │
│  │         }                                                      │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                       │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                          API LAYER (Phase 3)                         │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  POST   /api/influencers/[id]/reels-metrics                          │
│         → Import Reels data, trigger auto-calculation                │
│                                                                       │
│  GET    /api/influencers/[id]/reels-metrics                          │
│         → Retrieve Reels performance                                 │
│                                                                       │
│  POST   /api/influencers/[id]/audit                                  │
│         → Create/update audit checklist                              │
│                                                                       │
│  GET    /api/influencers/[id]/audit                                  │
│         → Retrieve audit data                                        │
│                                                                       │
│  GET    /api/influencers/search?audit_grade=A,B&reels_engagement_min=5│
│         → Enhanced search with audit filters                         │
│                                                                       │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                        UI LAYER (Phase 4)                            │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ Influencer Detail Page                                        │  │
│  ├──────────────────────────────────────────────────────────────┤  │
│  │ • Overview Tab (existing)                                     │  │
│  │ • NEW: Audit Tab                                              │  │
│  │   ├─ Audit Checklist Form (10 sections)                       │  │
│  │   ├─ Reels Metrics Dashboard (charts, benchmarks)             │  │
│  │   ├─ Quality Scores (brand fit, safety, authenticity)         │  │
│  │   ├─ ROI Calculator (CPV, CPM, CPE)                           │  │
│  │   └─ Decision Panel (grade, go/no-go, test plan)              │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                       │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ Search Page (Enhanced)                                        │  │
│  ├──────────────────────────────────────────────────────────────┤  │
│  │ • Existing filters (followers, engagement, location)          │  │
│  │ • NEW: Audit Filters                                          │  │
│  │   ├─ Audit Grade (A/B/C)                                      │  │
│  │   ├─ Reels Engagement Rate (min)                              │  │
│  │   ├─ Save Rate (min)                                          │  │
│  │   ├─ Views-to-Followers Ratio (min)                           │  │
│  │   ├─ Brand Fit Score (min)                                    │  │
│  │   └─ Pricing (max)                                            │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                       │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ Influencer Card (Enhanced)                                    │  │
│  ├──────────────────────────────────────────────────────────────┤  │
│  │ • Existing: Avatar, name, followers, engagement               │  │
│  │ • NEW: Audit Grade Badge (A/B/C)                              │  │
│  │ • NEW: Reels Metrics Preview (median views, ER)               │  │
│  │ • NEW: Risk Flag Indicators                                   │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                       │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                      AI LAYER (Phase 5 - Future)                     │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  • Brand Fit Analysis (bio, content themes)                          │
│  • Authenticity Detection (bot followers, fake engagement)           │
│  • Content Quality Scoring (hooks, pacing, editing)                  │
│  • Risk Flag Detection (controversial content, compliance)           │
│                                                                       │
└─────────────────────────────────────────────────────────────────────┘
```

## Data Flow

### 1. Import Reels Data
```
User → POST /api/influencers/[id]/reels-metrics
     → Insert into influencer_reels_metrics
     → TRIGGER: update_influencer_reels_summary
     → Auto-update influencers.reels_median_views, etc.
```

### 2. Conduct Audit
```
User → Fill Audit Checklist Form
     → POST /api/influencers/[id]/audit
     → Insert into influencer_audits
     → Update influencers.audit_overall_grade, etc.
```

### 3. Search with Filters
```
User → Apply Audit Filters (grade, Reels ER, etc.)
     → GET /api/influencers/search?audit_grade=A,B&reels_engagement_min=5
     → Query influencers WHERE audit_overall_grade IN ('A','B')
                           AND reels_engagement_rate >= 5
     → Return filtered results
```

### 4. Auto-Calculation
```
INSERT Reel → influencer_reels_metrics
           ↓
    TRIGGER fires
           ↓
    Calculate median from last 12 Reels
           ↓
    UPDATE influencers SET reels_median_views = X,
                           reels_views_to_followers_ratio = Y
```

## Security Model (RLS)

```
influencer_reels_metrics
├─ SELECT: All authenticated users (public data)
└─ INSERT/UPDATE: All authenticated users (for data import)

influencer_audits
├─ SELECT: Workspace members only
├─ INSERT: Workspace members only
├─ UPDATE: Workspace members only
└─ DELETE: Workspace members only
    (Scoped by workspace_id via RLS)

influencers (extended)
└─ SELECT: All authenticated users (public data)
    (Audit fields visible but editable via audits table)
```

## Performance Optimizations

### Indexes Created
```
• influencers.audit_overall_grade (WHERE NOT NULL)
• influencers.reels_engagement_rate
• influencers.audit_brand_fit_score (WHERE NOT NULL)
• influencers.audit_authenticity_score (WHERE NOT NULL)
• influencers.pricing_rate (WHERE NOT NULL)
• influencer_reels_metrics.influencer_id
• influencer_reels_metrics.posted_at DESC
• influencer_reels_metrics.views DESC
• influencer_audits.influencer_id
• influencer_audits.workspace_id
• influencer_audits.overall_grade (WHERE NOT NULL)
```

### Query Patterns
```sql
-- Fast: Uses index on audit_overall_grade
SELECT * FROM influencers 
WHERE audit_overall_grade IN ('A', 'B');

-- Fast: Uses index on reels_engagement_rate
SELECT * FROM influencers 
WHERE reels_engagement_rate >= 5.0;

-- Fast: Uses composite filtering
SELECT * FROM influencers 
WHERE audit_overall_grade = 'A'
  AND reels_engagement_rate >= 5.0
  AND pricing_rate <= 100000;
```

## Scalability

### Storage Estimates
```
influencer_reels_metrics:
• 12 Reels × 100,000 influencers = 1.2M rows
• ~500 bytes per row = ~600 MB

influencer_audits:
• 1 audit per influencer × 100,000 = 100K rows
• ~2 KB per row (JSONB) = ~200 MB

influencers (extended):
• +44 columns × 100,000 rows
• ~1 KB additional per row = ~100 MB

Total: ~900 MB for 100K influencers
```

### Performance Targets
```
• Reels import (12 Reels): <2 seconds
• Audit creation: <1 second
• Search with audit filters: <500ms
• Auto-calculation trigger: <100ms
```

---

**Version:** 1.0.0  
**Last Updated:** 2026-01-24
