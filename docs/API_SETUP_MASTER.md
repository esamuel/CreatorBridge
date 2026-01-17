# 🚀 API Setup Master Guide

## Quick Start: Which Platform Should I Start With?

### Recommended Order:

1. **🟢 START HERE: YouTube** (5 min, FREE, Easy)
   - Completely free
   - No approval needed
   - Just an API key
   - [Setup Guide](./API_SETUP_YOUTUBE.md)

2. **🟡 NEXT: Instagram** (15 min, FREE, Medium)
   - Free but requires setup
   - Need Business/Creator account
   - Long-lived token needed
   - [Setup Guide](./API_SETUP_INSTAGRAM.md)

3. **🟠 OPTIONAL: TikTok** (30 min + wait, FREE*, Hard)
   - Free but needs approval
   - Wait time: 1-7 days
   - Good for TikTok influencers
   - [Setup Guide](./API_SETUP_TIKTOK.md)

4. **🔴 SKIP FOR NOW: X** ($100/month, Medium)
   - Requires paid subscription
   - $100/month minimum
   - Only if you need X data
   - [Setup Guide](./API_SETUP_X.md)

## Platform Comparison

| Platform | Time | Cost | Difficulty | Approval | Recommended |
|----------|------|------|------------|----------|-------------|
| YouTube | 5 min | FREE | ⭐ Easy | None | ✅ YES - Start here! |
| Instagram | 15 min | FREE | ⭐⭐ Medium | None | ✅ YES |
| TikTok | 30 min | FREE | ⭐⭐⭐ Hard | 1-7 days | 🤔 If needed |
| X | 15 min | $100/mo | ⭐⭐ Medium | None | ❌ Skip for now |

## Step-by-Step: Get Started in 5 Minutes

### 1. Set Up YouTube (Recommended First)

**Why YouTube?**
- ✅ Easiest to set up
- ✅ Completely free
- ✅ No approval needed
- ✅ 10,000 free searches/day

**Quick Steps:**
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project
3. Enable "YouTube Data API v3"
4. Create an API key
5. Copy the key
6. Add to `.env.local`:
   ```bash
   YOUTUBE_API_KEY=AIzaSy...your_key_here
   ```
7. Restart dev server: `npm run dev`
8. Test: Search for `@youtube` or `@mrbeast`

**Full Guide**: [API_SETUP_YOUTUBE.md](./API_SETUP_YOUTUBE.md)

### 2. Set Up Instagram (If You Have a Business Account)

**Prerequisites:**
- Instagram Business or Creator account
- Facebook Page linked to Instagram

**Quick Steps:**
1. Create a Facebook App at [developers.facebook.com](https://developers.facebook.com)
2. Add Instagram Graph API product
3. Generate a long-lived access token
4. Get your Instagram Business Account ID
5. Add to `.env.local`:
   ```bash
   INSTAGRAM_GRAPH_ACCESS_TOKEN=your_token_here
   INSTAGRAM_GRAPH_USER_ID=your_ig_user_id_here
   ```
6. Restart dev server
7. Test: Search for `@instagram`

**Full Guide**: [API_SETUP_INSTAGRAM.md](./API_SETUP_INSTAGRAM.md)

### 3. Set Up TikTok (Optional - Requires Approval)

**Note**: Requires app approval from TikTok (1-7 days wait)

**Quick Steps:**
1. Register at [developers.tiktok.com](https://developers.tiktok.com)
2. Create an app
3. Apply for API access
4. Wait for approval (1-7 days)
5. Generate access token
6. Add to `.env.local`:
   ```bash
   TIKTOK_ACCESS_TOKEN=your_token_here
   ```

**Full Guide**: [API_SETUP_TIKTOK.md](./API_SETUP_TIKTOK.md)

### 4. Set Up X (Skip Unless You Need It)

**⚠️ Warning**: Requires $100/month subscription

Only set this up if:
- You specifically need X/Twitter influencer data
- You have budget for $100/month
- You've already set up the free platforms

**Full Guide**: [API_SETUP_X.md](./API_SETUP_X.md)

## After Adding Credentials

### 1. Update .env.local

Your `.env.local` should look like this:

```bash
# Existing Supabase config...
NEXT_PUBLIC_SUPABASE_URL=https://...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...

# Platform API Credentials
# YouTube (FREE - Start here!)
YOUTUBE_API_KEY=AIzaSy...your_key_here

# Instagram (FREE - If you have Business account)
INSTAGRAM_GRAPH_ACCESS_TOKEN=your_token_here
INSTAGRAM_GRAPH_USER_ID=your_ig_user_id_here

# TikTok (FREE - Requires approval)
TIKTOK_ACCESS_TOKEN=your_token_here

# X (PAID - $100/month - Skip for now)
X_BEARER_TOKEN=your_bearer_token_here
```

### 2. Restart Dev Server

**Important**: You must restart the server after adding credentials!

```bash
# Stop the current server (Ctrl+C in terminal)
npm run dev
```

### 3. Run Database Migration

Run this SQL in your Supabase SQL Editor:

```sql
-- Add X platform support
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

Or copy from: `supabase/migrations/20260115_add_x_platform.sql`

### 4. Test Each Platform

1. Go to http://localhost:3000/app/search
2. For each platform you set up:
   - Select the platform from dropdown
   - Search for a known username:
     - YouTube: `@youtube` or `@mrbeast`
     - Instagram: `@instagram` or `@cristiano`
     - TikTok: `@tiktok` or `@charlidamelio`
     - X: `@twitter` or `@elonmusk`
   - Verify data appears!

## Troubleshooting

### "Data sources not ready" error
- ✅ Check credentials are in `.env.local`
- ✅ Restart dev server
- ✅ Check browser console for specific errors

### No results for search
- ✅ Verify username exists on platform
- ✅ Check API credentials are valid
- ✅ For Instagram: Account must be Business/Creator
- ✅ Check API quotas/rate limits

### API errors
- **YouTube**: Check API is enabled in Google Cloud
- **Instagram**: Token may be expired (refresh it)
- **TikTok**: App may not be approved yet
- **X**: Need Basic tier ($100/month)

## What's Next?

Once you have at least one platform working:

1. **Search influencers** across platforms
2. **Save to lists** for organization
3. **View detailed reports** on each influencer
4. **Create campaigns** for outreach
5. **Track relationships** over time

## Cost Summary

| Platform | Setup Cost | Monthly Cost | Annual Cost |
|----------|-----------|--------------|-------------|
| YouTube | $0 | $0 | $0 |
| Instagram | $0 | $0 | $0 |
| TikTok | $0 | $0 | $0 |
| X | $0 | $100 | $1,200 |

**Recommendation**: Start with YouTube and Instagram (both free!)

## Support

- 📖 [Multi-Platform Search Guide](./MULTI_PLATFORM_SEARCH.md)
- 🔧 [Implementation Details](./MULTI_PLATFORM_IMPLEMENTATION.md)
- ⚡ [Quick Setup](./QUICK_SETUP_PLATFORMS.md)

---

**Ready to start?** Begin with YouTube - it takes just 5 minutes! 🚀
