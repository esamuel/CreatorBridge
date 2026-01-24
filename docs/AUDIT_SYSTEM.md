# Micro Influencer Audit System

## Overview

The Micro Influencer Audit System is a comprehensive framework for vetting micro influencers (10K–100K followers) with a strong focus on Instagram Reels performance metrics. This system enables data-driven decision making for influencer partnerships.

## Database Schema

### New Tables

#### 1. `influencer_reels_metrics`
Stores individual Reels performance data (typically last 12 Reels per influencer).

**Key Fields:**
- Core metrics: views, reach, likes, comments, shares, saves
- Watch time & retention: watch_time_seconds, retention_data (25%, 50%, 75%, 100%)
- Discovery: profile_visits, link_clicks, non_follower_reach
- Velocity: views_24h, views_48h (early traction indicators)
- Content analysis: duration_seconds, content_type, hook_quality_score

**Auto-calculation:**
When Reels data is inserted, a trigger automatically updates the influencer's summary metrics:
- `reels_median_views` (more reliable than average)
- `reels_views_to_followers_ratio`

#### 2. `influencer_audits`
Comprehensive audit records following the Micro Influencer Audit Checklist.

**Sections (stored as JSONB):**
1. **Profile Snapshot**: Handle, platform, niche, followers, avg views, location, contact
2. **Brand Fit & Safety**: Visual style match, values alignment, competitor ties, compliance
3. **Audience Quality**: Demographics match, growth patterns, comment authenticity
4. **Reels Metrics Summary**: Calculated from last 12 Reels (median views, ER, save/share rates)
5. **Growth & Stability**: 90-day growth, engagement trends
6. **Risk Flags**: Array of concerns (e.g., "frequent_giveaways", "low_retention_high_views")
7. **Pricing & ROI**: Proposed rate, deliverables, CPV/CPM/CPE, estimated ROAS
8. **Collaboration Readiness**: Professionalism, creative process, UTM tracking capability
9. **Decision**: Overall grade (A/B/C/D/F), go/no-go/test, notes
10. **Test Plan**: If "test" decision, includes A/B strategy, KPIs, measurement window

### Extended `influencers` Table

**New Reels Performance Columns:**
- `reels_median_views` - Median views from last 12 Reels
- `reels_views_to_followers_ratio` - Median views ÷ followers (benchmark: >1.0 strong, <0.3 weak)
- `reels_engagement_rate` - (likes + comments + shares + saves) ÷ views
- `reels_save_rate` - saves ÷ views (benchmark: 0.5%–2%)
- `reels_share_rate` - shares ÷ views (benchmark: 1%–3%)
- `reels_comment_rate` - comments ÷ views (benchmark: 0.1%–0.5%)
- `reels_avg_watch_time` - Average watch time in seconds
- `reels_retention_25pct/50pct/100pct` - Retention at key milestones
- `reels_non_follower_reach_pct` - Discovery potential (benchmark: >60%)
- `reels_posting_frequency` - Reels per week

**New Audit & Quality Columns:**
- `audit_brand_fit_score` (0-100)
- `audit_safety_score` (0-100)
- `audit_authenticity_score` (0-100)
- `audit_growth_stability_score` (0-100)
- `audit_overall_grade` ('A', 'B', 'C', 'D', 'F')
- `audit_notes` (JSONB)
- `audit_risk_flags` (JSONB array)
- `audit_last_updated` (timestamp)

**New Collaboration Columns:**
- `collaboration_readiness_score` (0-100)
- `past_brand_collabs` (JSONB array with details)
- `deliverables_proposed` (JSONB array)
- `media_kit_url`
- `usage_rights_terms` (JSONB)

**New ROI Columns:**
- `estimated_cpv` - Cost Per View
- `estimated_cpm` - Cost Per Mille (1000 views)
- `estimated_cpe` - Cost Per Engagement
- `pricing_rate` - Proposed rate in cents
- `pricing_currency` - Default 'USD'

## Key Metrics & Benchmarks

### Reels Performance Benchmarks

| Metric | Formula | Good | Excellent | Weak |
|--------|---------|------|-----------|------|
| Views-to-Follower Ratio | median views ÷ followers | 0.5×–2× | >1× | <0.3× |
| Engagement Rate | (L+C+Sh+Sv) ÷ views × 100 | 3%–8% | >8% | <3% |
| Save Rate | saves ÷ views × 100 | 0.5%–2% | >2% | <0.5% |
| Share Rate | shares ÷ views × 100 | 1%–3% | >3% | <1% |
| Comment Rate | comments ÷ views × 100 | 0.1%–0.5% | >0.5% | <0.1% |
| 25% Retention | % watched at 25% mark | >40% | >60% | <30% |
| 50% Retention | % watched at 50% mark | >20% | >40% | <15% |
| Non-Follower Reach | non-followers ÷ total reach × 100 | >60% | >75% | <40% |
| Velocity (24h) | views in first 24h ÷ lifetime views | 60%–80% | >80% | <50% |
| Posting Frequency | Reels per week | 2–5 | 5–7 | <2 |

### ROI Benchmarks

| Metric | Formula | Typical Range |
|--------|---------|---------------|
| CPV | total cost ÷ expected views | $0.01–$0.05 |
| CPM | (total cost ÷ expected views) × 1000 | $10–$50 |
| CPE | total cost ÷ expected engagements | $0.50–$3 |

## API Endpoints

### Reels Metrics

#### `POST /api/influencers/[id]/reels-metrics`
Bulk import Reels data for an influencer.

**Request Body:**
```json
{
  "reels": [
    {
      "reel_url": "https://instagram.com/reel/...",
      "reel_external_id": "ABC123",
      "views": 12500,
      "reach": 10800,
      "likes": 850,
      "comments": 42,
      "shares": 215,
      "saves": 180,
      "watch_time_seconds": 8,
      "retention_data": {"25": 45, "50": 22, "75": 12, "100": 8},
      "profile_visits": 65,
      "posted_at": "2026-01-20T10:00:00Z"
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "imported": 12,
  "summary": {
    "median_views": 12000,
    "views_to_followers_ratio": 0.85,
    "engagement_rate": 6.5
  }
}
```

#### `GET /api/influencers/[id]/reels-metrics`
Retrieve Reels performance data.

**Query Params:**
- `limit` - Number of Reels to return (default: 12)
- `sort` - Sort order: 'recent' | 'views' (default: 'recent')

### Audits

#### `POST /api/influencers/[id]/audit`
Create or update an audit for an influencer.

**Request Body:**
```json
{
  "profile_snapshot": {
    "handle": "@fitnessguru",
    "platform": "instagram",
    "niche": "fitness",
    "followers": 45000,
    "avg_reels_views": 12000,
    "country": "US",
    "contact": "hello@fitnessguru.com"
  },
  "brand_fit_safety": {
    "visual_style_match": true,
    "values_aligned": true,
    "no_competitor_ties": true,
    "content_safe": true,
    "notes": "Perfect fit for wellness brand"
  },
  "audience_quality": {
    "demographics_match": true,
    "realistic_growth": true,
    "authentic_comments": true,
    "non_follower_reach_pct": 65,
    "notes": "High quality audience"
  },
  "reels_metrics_summary": {
    "median_views": 12000,
    "engagement_rate": 6.5,
    "save_rate": 1.2
  },
  "pricing_roi": {
    "proposed_rate": 50000,
    "currency": "USD",
    "deliverables": "3 Reels over 2 weeks",
    "expected_views": 36000,
    "cpv": 0.0139,
    "cpm": 13.89
  },
  "overall_grade": "A",
  "go_no_go": "go",
  "decision_notes": "Excellent fit, strong metrics"
}
```

#### `GET /api/influencers/[id]/audit`
Retrieve the latest audit for an influencer.

**Response:**
```json
{
  "id": "uuid",
  "influencer_id": "uuid",
  "overall_grade": "A",
  "go_no_go": "go",
  "profile_snapshot": {...},
  "reels_metrics_summary": {...},
  "pricing_roi": {...},
  "created_at": "2026-01-24T10:00:00Z"
}
```

### Enhanced Search

#### `GET /api/influencers/search`
Search with new audit filters.

**New Query Params:**
- `audit_grade` - Filter by grade: A,B,C (comma-separated)
- `reels_engagement_min` - Minimum Reels engagement rate (e.g., 5.0)
- `reels_save_rate_min` - Minimum save rate (e.g., 1.0)
- `reels_views_to_followers_min` - Minimum views-to-followers ratio (e.g., 0.5)
- `brand_fit_score_min` - Minimum brand fit score (0-100)
- `authenticity_score_min` - Minimum authenticity score (0-100)
- `pricing_max` - Maximum pricing rate in cents

**Example:**
```
GET /api/influencers/search?audit_grade=A,B&reels_engagement_min=5&pricing_max=100000
```

## Helper Functions

### `calculate_reels_metrics_summary(influencer_id)`
PostgreSQL function that calculates summary metrics from the last 12 Reels.

**Returns:**
```json
{
  "median_views": 12000,
  "views_to_followers_ratio": 0.85,
  "engagement_rate": 6.5,
  "save_rate": 1.2,
  "share_rate": 2.1,
  "comment_rate": 0.3,
  "calculated_at": "2026-01-24T10:00:00Z"
}
```

**Usage:**
```sql
SELECT calculate_reels_metrics_summary('influencer-uuid-here');
```

## Triggers

### `update_influencer_reels_summary`
Automatically updates influencer summary metrics when new Reels data is inserted.

**Triggered on:** INSERT or UPDATE on `influencer_reels_metrics`

**Updates:**
- `influencers.reels_median_views`
- `influencers.reels_views_to_followers_ratio`
- `influencers.profile_updated_at`

## Audit Workflow

### 1. Data Collection
- Import last 12 Reels via API or manual entry
- Gather audience demographics from Instagram Insights
- Collect past brand collaboration data

### 2. Automated Analysis
- System calculates median views, engagement rates
- Triggers update influencer summary fields
- Flags potential risks (e.g., sudden follower spikes)

### 3. Manual Review
- Fill out audit checklist sections
- Assign scores (0-100) for brand fit, safety, authenticity
- Document risk flags and notes

### 4. ROI Calculation
- Input proposed rate and deliverables
- System calculates CPV, CPM, CPE
- Estimate revenue and ROAS if conversion data available

### 5. Decision
- Assign overall grade (A/B/C/D/F)
- Make go/no-go/test decision
- If "test", define test plan with KPIs

### 6. Tracking
- Monitor test campaign performance
- Update audit with actual results
- Refine future estimates based on data

## Best Practices

### Use Medians, Not Averages
Viral outliers can skew averages. Median views provide a more reliable baseline.

### Segment by Content Type
Tutorial Reels may have different benchmarks than lifestyle content. Track `content_type` in Reels data.

### Prioritize Save/Share Rates
These indicate real influence beyond passive viewing. High save rates suggest valuable, reference-worthy content.

### Watch Retention Curves
Low retention with high views may indicate clickbait hooks. Look for consistent retention through 50%+.

### Track Non-Follower Reach
High non-follower reach (>60%) indicates strong discovery potential and algorithm favor.

### Document Everything
Use the `notes` fields extensively. Future audits benefit from historical context.

### Test Before Committing
For B-grade influencers, run a small test campaign (2-3 Reels) before signing larger deals.

## Migration

To apply this system to your database:

```bash
# Run the migration
psql -h your-db-host -U your-user -d your-db -f supabase/migrations/20260124_influencer_audit_system.sql
```

Or via Supabase Dashboard:
1. Go to SQL Editor
2. Paste contents of `20260124_influencer_audit_system.sql`
3. Run the query

## Next Steps

1. **Phase 3**: Build API endpoints for Reels metrics and audits
2. **Phase 4**: Create UI components (Audit Checklist form, Reels Dashboard)
3. **Phase 5**: Integrate AI for automated brand fit analysis and risk detection

---

**Last Updated:** 2026-01-24  
**Version:** 1.0.0
