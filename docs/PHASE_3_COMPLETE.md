# Phase 3 Complete: API Endpoints for Audit System

## ✅ What We Built

Complete REST API endpoints to power the Micro Influencer Audit System, enabling:
- Importing and retrieving Reels metrics
- Creating and updating audits
- Enhanced search with audit filters

---

## 📦 API Endpoints Created

### 1. Reels Metrics API

**File:** `/src/app/api/influencers/[id]/reels-metrics/route.ts`

#### `GET /api/influencers/[id]/reels-metrics`
Retrieve Reels performance data for an influencer.

**Query Parameters:**
- `limit` (number, default: 12) - Number of Reels to return
- `sort` (string, default: 'recent') - Sort order: 'recent' | 'views'

**Response:**
```json
{
  "success": true,
  "data": {
    "reels": [...],
    "count": 12,
    "summary": {
      "median_views": 12000,
      "avg_engagement_rate": 6.5,
      "avg_save_rate": 1.2,
      "avg_share_rate": 2.1,
      "avg_comment_rate": 0.3,
      "total_reels": 12
    }
  }
}
```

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

**Features:**
- ✅ Validates influencer exists
- ✅ Upserts Reels (handles duplicates via `reel_external_id`)
- ✅ Triggers auto-calculation of influencer summary
- ✅ Returns summary statistics

---

### 2. Audit API

**File:** `/src/app/api/influencers/[id]/audit/route.ts`

#### `GET /api/influencers/[id]/audit`
Retrieve the latest audit for an influencer (workspace-scoped).

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "influencer_id": "uuid",
    "profile_snapshot": {...},
    "brand_fit_safety": {...},
    "audience_quality": {...},
    "reels_metrics_summary": {...},
    "growth_stability": {...},
    "risk_flags": [...],
    "pricing_roi": {...},
    "collaboration_readiness": {...},
    "overall_grade": "A",
    "go_no_go": "go",
    "decision_notes": "...",
    "test_plan": null,
    "created_at": "2026-01-24T10:00:00Z"
  }
}
```

#### `POST /api/influencers/[id]/audit`
Create a new audit for an influencer.

**Request Body:**
```json
{
  "profile_snapshot": {
    "handle": "@fitnessguru",
    "platform": "instagram",
    "niche": "fitness",
    "followers": 45000,
    "avg_reels_views": 12000,
    "country": "US"
  },
  "brand_fit_safety": {
    "visual_style_match": true,
    "values_aligned": true,
    "notes": "Perfect fit"
  },
  "audience_quality": {
    "demographics_match": true,
    "authentic_comments": true,
    "non_follower_reach_pct": 65
  },
  "reels_metrics_summary": {
    "median_views": 12000,
    "engagement_rate": 6.5
  },
  "pricing_roi": {
    "proposed_rate": 50000,
    "currency": "USD",
    "cpv": 0.0139
  },
  "overall_grade": "A",
  "go_no_go": "go",
  "decision_notes": "Excellent fit"
}
```

**Features:**
- ✅ Workspace-scoped (RLS enforced)
- ✅ Auto-updates influencer summary fields
- ✅ Stores comprehensive audit data in JSONB

#### `PATCH /api/influencers/[id]/audit`
Update an existing audit (merges with existing data).

**Request Body:** (same structure as POST, only include fields to update)

**Features:**
- ✅ Merges with existing audit data
- ✅ Updates influencer summary fields
- ✅ Preserves audit history

---

### 3. Enhanced Search API

**File:** `/src/app/api/influencers/search/route.ts` (modified)

#### `GET /api/influencers/search`
Search influencers with **new audit filters**.

**New Query Parameters:**
- `audit_grade` (string) - Filter by grade: "A,B,C" (comma-separated)
- `reels_engagement_min` (number) - Minimum Reels engagement rate (e.g., 5.0)
- `reels_save_rate_min` (number) - Minimum save rate (e.g., 1.0)
- `reels_views_to_followers_min` (number) - Minimum views-to-followers ratio (e.g., 0.5)
- `brand_fit_score_min` (number) - Minimum brand fit score (0-100)
- `authenticity_score_min` (number) - Minimum authenticity score (0-100)
- `pricing_max` (number) - Maximum pricing rate in cents

**Example:**
```
GET /api/influencers/search?audit_grade=A,B&reels_engagement_min=5&pricing_max=100000
```

**Response:**
```json
{
  "data": [...],
  "total": 150,
  "page": 1,
  "limit": 20,
  "total_pages": 8
}
```

---

## 🔧 Features Implemented

### Auto-Calculation
When Reels are imported via POST, the database trigger automatically:
1. Calculates median views from last 12 Reels
2. Updates `influencers.reels_median_views`
3. Updates `influencers.reels_views_to_followers_ratio`

### Summary Statistics
The API calculates and returns:
- Median views (more reliable than average)
- Average engagement rate
- Average save/share/comment rates
- Total Reels count

### Workspace Isolation
Audits are workspace-scoped via RLS policies:
- Users can only see audits from their workspace
- Automatic workspace_id assignment on create

### Data Validation
- Validates influencer exists before operations
- Handles duplicate Reels via upsert
- Validates user authentication and workspace membership

---

## 🎯 Usage Examples

### 1. Import Reels Data
```typescript
const response = await fetch(`/api/influencers/${influencerId}/reels-metrics`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    reels: [
      {
        reel_external_id: 'ABC123',
        views: 12500,
        likes: 850,
        comments: 42,
        shares: 215,
        saves: 180,
        posted_at: '2026-01-20T10:00:00Z'
      },
      // ... more Reels
    ]
  })
});

const { data } = await response.json();
console.log('Imported:', data.imported);
console.log('Summary:', data.summary);
```

### 2. Create an Audit
```typescript
const response = await fetch(`/api/influencers/${influencerId}/audit`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    profile_snapshot: {
      handle: '@fitnessguru',
      platform: 'instagram',
      followers: 45000
    },
    overall_grade: 'A',
    go_no_go: 'go',
    decision_notes: 'Excellent fit for wellness brand'
  })
});

const { data: audit } = await response.json();
```

### 3. Search with Audit Filters
```typescript
const params = new URLSearchParams({
  audit_grade: 'A,B',
  reels_engagement_min: '5',
  pricing_max: '100000',
  platform: 'instagram'
});

const response = await fetch(`/api/influencers/search?${params}`);
const { data: influencers } = await response.json();
```

---

## 📊 Database Integration

### Trigger Behavior
When you POST Reels data:
```
POST /api/influencers/[id]/reels-metrics
  ↓
Insert into influencer_reels_metrics
  ↓
TRIGGER: update_influencer_reels_summary fires
  ↓
Auto-updates influencers table:
  - reels_median_views
  - reels_views_to_followers_ratio
```

### Audit Updates
When you POST/PATCH an audit:
```
POST /api/influencers/[id]/audit
  ↓
Insert into influencer_audits
  ↓
API also updates influencers table:
  - audit_overall_grade
  - audit_brand_fit_score
  - audit_safety_score
  - audit_authenticity_score
  - audit_growth_stability_score
  - audit_last_updated
  - pricing_rate, estimated_cpv, etc.
```

---

## 🔐 Security

### Authentication
All endpoints require authentication:
```typescript
const { data: { user } } = await supabase.auth.getUser();
if (!user) {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
}
```

### Workspace Isolation
Audits are scoped to user's workspace:
```typescript
const { data: membership } = await supabase
  .from('workspace_members')
  .select('workspace_id')
  .eq('user_id', user.id)
  .single();
```

### RLS Policies
- `influencer_reels_metrics`: Public read, authenticated write
- `influencer_audits`: Workspace members only (all operations)

---

## ✅ Testing

### Test Reels Import
```bash
curl -X POST http://localhost:3000/api/influencers/YOUR_ID/reels-metrics \
  -H "Content-Type: application/json" \
  -d '{
    "reels": [{
      "reel_external_id": "test123",
      "views": 10000,
      "likes": 500,
      "comments": 25,
      "shares": 100,
      "saves": 75
    }]
  }'
```

### Test Audit Creation
```bash
curl -X POST http://localhost:3000/api/influencers/YOUR_ID/audit \
  -H "Content-Type: application/json" \
  -d '{
    "overall_grade": "A",
    "go_no_go": "go",
    "decision_notes": "Test audit"
  }'
```

### Test Search with Filters
```bash
curl "http://localhost:3000/api/influencers/search?audit_grade=A,B&reels_engagement_min=5"
```

---

## 🚀 Next Steps (Phase 4)

Now that the API is complete, we can build the UI:
1. **Audit Checklist Form** - Interactive form matching the template
2. **Reels Metrics Dashboard** - Charts and benchmarks
3. **Search Filter UI** - Audit grade, Reels performance filters
4. **Influencer Card Enhancements** - Show audit badges and Reels metrics

---

**Status:** ✅ Phase 3 Complete  
**Next:** Phase 4 - UI Components  
**Version:** 1.0.0  
**Date:** 2026-01-24
