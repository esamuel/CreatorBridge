# ✅ Quick Action Checklist

Use this checklist to get your platforms up and running!

## Before You Start
- [ ] Read the [Master Setup Guide](./API_SETUP_MASTER.md)
- [ ] Decide which platforms you want to enable
- [ ] Have your `.env.local` file open

---

## 🟢 YouTube Setup (Recommended - Start Here!)

**Time**: 5 minutes | **Cost**: FREE | **Difficulty**: Easy

- [ ] Go to [Google Cloud Console](https://console.cloud.google.com)
- [ ] Create a new project (or select existing)
- [ ] Enable "YouTube Data API v3"
- [ ] Create an API key
- [ ] Copy the API key
- [ ] Add to `.env.local`:
  ```bash
  YOUTUBE_API_KEY=AIzaSy...your_key_here
  ```
- [ ] Save the file
- [ ] Restart dev server: `npm run dev`
- [ ] Test: Go to http://localhost:3000/app/search
- [ ] Select "YouTube" platform
- [ ] Search for: `@youtube` or `@mrbeast`
- [ ] ✅ Verify results appear!

**Full Guide**: [API_SETUP_YOUTUBE.md](./API_SETUP_YOUTUBE.md)

---

## 🟡 Instagram Setup (If You Have Business Account)

**Time**: 15 minutes | **Cost**: FREE | **Difficulty**: Medium

### Prerequisites
- [ ] Instagram Business or Creator account
- [ ] Facebook Page linked to Instagram

### Steps
- [ ] Go to [Facebook Developers](https://developers.facebook.com/apps)
- [ ] Create a new app (type: Business)
- [ ] Add "Instagram Graph API" product
- [ ] Generate access token with permissions:
  - `instagram_basic`
  - `instagram_manage_insights`
  - `pages_read_engagement`
- [ ] Exchange for long-lived token (60 days)
- [ ] Get your Instagram Business Account ID
- [ ] Add to `.env.local`:
  ```bash
  INSTAGRAM_GRAPH_ACCESS_TOKEN=your_token_here
  INSTAGRAM_GRAPH_USER_ID=your_ig_user_id_here
  ```
- [ ] Save the file
- [ ] Restart dev server: `npm run dev`
- [ ] Test: Search for `@instagram`
- [ ] ✅ Verify results appear!

**Full Guide**: [API_SETUP_INSTAGRAM.md](./API_SETUP_INSTAGRAM.md)

---

## 🟠 TikTok Setup (Optional - Requires Approval)

**Time**: 30 min + wait | **Cost**: FREE | **Difficulty**: Hard

### Note: Requires 1-7 days approval wait

- [ ] Register at [TikTok Developers](https://developers.tiktok.com)
- [ ] Create an app
- [ ] Fill out app details and use case
- [ ] Submit for API access approval
- [ ] Wait for approval email (1-7 days)
- [ ] Once approved, generate access token
- [ ] Add to `.env.local`:
  ```bash
  TIKTOK_ACCESS_TOKEN=your_token_here
  ```
- [ ] Save the file
- [ ] Restart dev server: `npm run dev`
- [ ] Test: Search for `@tiktok`
- [ ] ✅ Verify results appear!

**Full Guide**: [API_SETUP_TIKTOK.md](./API_SETUP_TIKTOK.md)

---

## 🔴 X (Twitter) Setup (Skip Unless You Need It)

**Time**: 15 minutes | **Cost**: $100/month | **Difficulty**: Medium

### ⚠️ Warning: Requires Paid Subscription

Only do this if:
- [ ] You specifically need X/Twitter data
- [ ] You have budget for $100/month
- [ ] You've already set up free platforms

### Steps
- [ ] Go to [Twitter Developer Portal](https://developer.twitter.com)
- [ ] Apply for API access
- [ ] Subscribe to Basic tier ($100/month)
- [ ] Create an app
- [ ] Generate Bearer Token
- [ ] Add to `.env.local`:
  ```bash
  X_BEARER_TOKEN=your_bearer_token_here
  ```
- [ ] Save the file
- [ ] Restart dev server: `npm run dev`
- [ ] Test: Search for `@twitter`
- [ ] ✅ Verify results appear!

**Full Guide**: [API_SETUP_X.md](./API_SETUP_X.md)

---

## After Setup

### Run Database Migration
- [ ] Open Supabase SQL Editor
- [ ] Run the migration from `supabase/migrations/20260115_add_x_platform.sql`
- [ ] Or paste this SQL:
  ```sql
  DO $$ 
  BEGIN
    IF NOT EXISTS (
      SELECT 1
      FROM pg_enum e
      JOIN pg_type t ON t.oid = e.enumtypid
      WHERE t.typname = 'influencer_platform' AND e.enumlabel = 'x'
    ) THEN
      ALTER TYPE public.influencer_platform ADD VALUE 'x';
    END IF;
  END $$;
  ```
- [ ] ✅ Migration successful!

### Verify Everything Works
- [ ] All credentials added to `.env.local`
- [ ] Dev server restarted
- [ ] Database migration run
- [ ] Each platform tested with search
- [ ] Results appearing correctly
- [ ] Data sources created in Supabase

### Check Data Sources
- [ ] Go to Supabase → Table Editor → `data_sources`
- [ ] Verify entries exist for your platforms:
  - `youtube_data` (if YouTube set up)
  - `instagram_graph` (if Instagram set up)
  - `tiktok_api` (if TikTok set up)
  - `x_api` (if X set up)

---

## Troubleshooting

### Common Issues

**"Data sources not ready" error**
- [ ] Check credentials in `.env.local`
- [ ] Restart dev server
- [ ] Check browser console for errors

**No results for search**
- [ ] Verify username exists on platform
- [ ] Check API credentials are valid
- [ ] For Instagram: Account must be Business/Creator
- [ ] Check API quotas/rate limits

**API errors**
- [ ] YouTube: API enabled in Google Cloud?
- [ ] Instagram: Token expired? (refresh it)
- [ ] TikTok: App approved yet?
- [ ] X: Have Basic tier subscription?

---

## What's Next?

Once you have at least one platform working:

- [ ] Search for influencers across platforms
- [ ] Save influencers to lists
- [ ] View detailed reports
- [ ] Create outreach campaigns
- [ ] Track relationships

---

## Recommended Path

**Fastest Start** (5 minutes):
1. ✅ Set up YouTube only
2. Test and verify it works
3. Add other platforms later

**Best Coverage** (20 minutes):
1. ✅ Set up YouTube (5 min)
2. ✅ Set up Instagram (15 min)
3. Skip TikTok and X for now

**Complete Setup** (varies):
1. ✅ YouTube (5 min)
2. ✅ Instagram (15 min)
3. ⏳ TikTok (apply and wait)
4. 💰 X (if budget allows)

---

**Ready?** Start with YouTube - it's the easiest! 🚀
