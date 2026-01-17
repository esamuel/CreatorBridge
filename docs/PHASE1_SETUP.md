# Phase 1 Setup Guide: Enhanced Discovery Engine

This guide will help you set up the Phase 1 features for the AI-Driven Automated Talent Agency.

## Overview

Phase 1 adds **"Hidden Gem" discovery filters** to identify under-monetized micro-influencers:

- ✅ **Sentiment Analysis**: Detect buying intent in comments
- ✅ **Commercial Silence Detection**: Find influencers without existing monetization
- ✅ **Growth Velocity Tracking**: Identify "Rising Stars" with >10% growth

---

## Prerequisites

Before starting, ensure you have:

- ✅ CreatorBridge already set up and running (`npm run dev` works)
- ✅ Supabase database configured
- ✅ Access to Supabase SQL Editor

---

## Step 1: Database Migration

Apply the Phase 1 database schema to add new tables and columns.

### Instructions

1. **Open Supabase SQL Editor**
   - Go to https://supabase.com/dashboard
   - Select your project
   - Click "SQL Editor" in the left sidebar

2. **Run the migration**
   - Open `supabase/phase1-discovery-migration.sql`
   - Copy the entire contents
   - Paste into the SQL Editor
   - Click "Run" or press `Ctrl/Cmd + Enter`

3. **Verify success**
   Run this query to confirm the new columns exist:
   ```sql
   SELECT column_name, data_type 
   FROM information_schema.columns 
   WHERE table_name = 'influencers' 
   AND column_name IN ('has_commercial_links', 'sentiment_score', 'follower_growth_30d');
   ```

   You should see 3 rows returned.

---

## Step 2: Google Gemini API Setup

The AI analysis features use Google's Gemini API (free tier available).

### Get Your API Key

1. **Visit Google AI Studio**
   - Go to https://aistudio.google.com/app/apikey
   - Sign in with your Google account

2. **Create API Key**
   - Click "Create API Key"
   - Select "Create API key in new project" (or use existing project)
   - Copy the generated key

3. **Add to Environment**
   ```bash
   # Open your .env.local file and add:
   GEMINI_API_KEY=your_key_here
   ```

   > **Note**: The key is already configured in your `.env.local` if you see it there

4. **Restart Dev Server**
   ```bash
   # Stop the current server (Ctrl+C)
   npm run dev
   ```

---

## Step 3: Verify Installation

Let's test that everything is working!

### Test 1: Check API Routes

The development environment should have created these new API routes:

```bash
# Test the analysis status endpoint
curl http://localhost:3000/api/analysis/status/[any-influencer-id]
```

### Test 2: Check New Directories

Verify these files exist:

```
src/
  lib/
    ai/
      gemini-client.ts          ✅ AI client
    analysis/
      sentiment-analyzer.ts     ✅ Sentiment analysis
      commercial-detector.ts    ✅ Commercial detection
      growth-tracker.ts         ✅ Growth tracking
  app/
    api/
      analysis/
        hidden-gem/
          route.ts              ✅ Analysis API
        status/
          [influencerId]/
            route.ts            ✅ Status API
```

---

## Step 4: Test with Real Data

Now let's analyze an influencer from your database.

### Option A: Using the Browser

1. Navigate to your app at http://localhost:3000
2. Search for any influencer
3. Open browser dev tools (F12)
4. Run this in the console:

```javascript
// Replace with a real influencer ID from your database
const influencerId = 'your-influencer-id-here';

fetch(`/api/analysis/status/${influencerId}`)
  .then(r => r.json())
  .then(data => console.log('Analysis Status:', data));
```

### Option B: Using cURL

```bash
# Get an influencer ID from your database first
INFLUENCER_ID="paste-id-here"

# Check analysis status
curl "http://localhost:3000/api/analysis/status/$INFLUENCER_ID"
```

---

## Understanding the Results

When you check an influencer's status, you'll see:

```json
{
  "isHiddenGem": true/false,
  "metrics": {
    "followers": 50000,
    "engagementRate": 4.5,
    "growthRate": 12.5,        // 12.5% growth in 30 days
    "sentimentScore": null,     // Not analyzed yet
    "hasCommercialLinks": false
  },
  "analysis": {
    "sentiment": {
      "needsUpdate": true       // Needs comments to analyze
    },
    "commercial": {
      "needsUpdate": true       // Will be analyzed on first run
    },
    "growth": {
      "needsUpdate": true       // Needs historical data
    }
  }
}
```

### Hidden Gem Criteria

An influencer is classified as a **Hidden Gem** if:

- ✅ Followers: 10,000 - 100,000
- ✅ Engagement Rate: ≥ 3.0%
- ✅ No commercial links detected
- ✅ Growth Rate: ≥ 10% in last 30 days

---

## Next Steps

### 1. Build Historical Data

Growth tracking requires historical follower data. To start building this:

```typescript
// This will be done automatically when you fetch influencer profiles
// But you can also manually trigger snapshots:

import { recordFollowerSnapshot } from '@/lib/analysis/growth-tracker';

// Record current state
await recordFollowerSnapshot(
  influencerId,
  currentFollowers,
  currentFollowing,
  postsCount,
  engagementRate
);
```

### 2. Integrate with Platform APIs

To get comment data for sentiment analysis, you'll need to:

- Extend Instagram/TikTok/YouTube providers to fetch recent comments
- Pass comments to the sentiment analyzer
- This is covered in **Week 2** of the implementation plan

### 3. Add UI Filters

In **Week 3**, we'll add these search filters:

- 🔍 "Hidden Gems Only" toggle
- 🔍 "Rising Stars" filter (>10% growth)
- 🔍 "High Buying Intent" filter (sentiment score > 0.7)

---

## Troubleshooting

### Issue: "GEMINI_API_KEY not found"

**Solution**: Make sure you've added the key to `.env.local` and restarted the dev server.

```bash
# Check if the key is set
grep GEMINI_API_KEY .env.local

# Restart dev server
npm run dev
```

### Issue: "Module not found" errors

**Solution**: Make sure TypeScript can find the new modules:

```bash
# Restart TypeScript server in VS Code
# Press Cmd+Shift+P -> "TypeScript: Restart TS Server"

# Or restart dev server
npm run dev
```

### Issue: Database migration failed

**Solution**: Check if the tables already exist:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_name IN ('comment_sentiment', 'follower_history', 'commercial_activity');
```

If they exist, the migration already ran successfully!

---

## What's Next?

✅ **You've completed Phase 1 setup!**

The development environment is now ready for:

- Week 1: Implementing sentiment analysis from platform APIs
- Week 2: Adding growth velocity tracking automation
- Week 3: Building the enhanced search UI with new filters
- Week 4: Testing with real influencer data

---

## Questions?

Check the implementation plan at:
`/brain/[conversation-id]/implementation_plan.md`

Or review the blueprint at:
`What_is_coming.md`
