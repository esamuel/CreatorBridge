# Quick Setup Guide: Multi-Platform Influencer Search

## Prerequisites
- CreatorBridge app running locally
- Access to Supabase dashboard
- Developer accounts for platforms you want to use

## Step-by-Step Setup

### 1. Run Database Migration

Open your Supabase SQL Editor and run:

```sql
-- Add X (Twitter) platform support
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

Or run the migration file:
```bash
# Copy the SQL from supabase/migrations/20260115_add_x_platform.sql
# and paste it into Supabase SQL Editor
```

### 2. Set Up API Credentials

Choose which platforms you want to enable and follow the setup for each:

#### Option A: Instagram Only (Easiest)
Already configured if you have Instagram Graph API credentials.

#### Option B: Add YouTube (Recommended - Free & Easy)
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select existing
3. Enable "YouTube Data API v3"
4. Create credentials → API Key
5. Add to `.env.local`:
   ```bash
   YOUTUBE_API_KEY=your_api_key_here
   ```

#### Option C: Add TikTok
1. Register at [developers.tiktok.com](https://developers.tiktok.com)
2. Create an app
3. Request access to TikTok for Developers
4. Generate access token
5. Add to `.env.local`:
   ```bash
   TIKTOK_ACCESS_TOKEN=your_token_here
   ```

#### Option D: Add X (Twitter)
⚠️ **Note**: Requires paid Elevated access ($100/month minimum)

1. Apply at [developer.twitter.com](https://developer.twitter.com)
2. Create an app
3. Upgrade to Elevated access
4. Generate Bearer Token
5. Add to `.env.local`:
   ```bash
   X_BEARER_TOKEN=your_bearer_token_here
   ```

### 3. Restart Your Dev Server

```bash
# Stop the current server (Ctrl+C)
npm run dev
```

### 4. Test Each Platform

1. Go to http://localhost:3000/app/search
2. Select a platform from the dropdown
3. Search for a known username with @:
   - Instagram: `@instagram`
   - TikTok: `@tiktok`
   - YouTube: `@youtube` or `@mrbeast`
   - X: `@twitter`

4. Verify the influencer data appears

### 5. Verify Data Sources

Check that data sources were created automatically:

1. Go to Supabase → Table Editor → `data_sources`
2. You should see entries for each platform you configured:
   - `instagram_graph` (if Instagram is set up)
   - `youtube_data` (if YouTube is set up)
   - `tiktok_api` (if TikTok is set up)
   - `x_api` (if X is set up)

## Troubleshooting

### "Data sources not ready" error
- **Cause**: API credentials not set or invalid
- **Fix**: Check `.env.local` has the correct credentials
- **Fix**: Restart dev server after adding credentials

### No results for @username search
- **Instagram**: Make sure the account is a Business/Creator account
- **YouTube**: Try searching by channel name instead of @handle
- **TikTok**: Verify your app has proper API access
- **X**: Ensure you have Elevated access (not Essential)

### Rate limit errors
- **YouTube**: You've exceeded 10,000 quota units/day
- **Instagram**: You've exceeded 200 calls/hour
- **Solution**: Wait for the rate limit to reset

### TypeScript errors
The existing TypeScript error in `src/app/api/lists/[id]/influencers/route.ts` is unrelated to the platform changes and can be ignored for now.

## What's Next?

Once you have platforms set up:

1. **Search influencers** across all platforms
2. **Save to lists** - organize influencers by campaign
3. **View reports** - see detailed analytics
4. **Create campaigns** - manage outreach across platforms

## Cost Summary

| Platform | Setup Time | Cost | Difficulty |
|----------|-----------|------|------------|
| Instagram | 15 min | Free | Medium |
| YouTube | 5 min | Free | Easy ✅ |
| TikTok | 30 min | Free* | Hard |
| X | 15 min | $100/mo | Medium |

*TikTok requires app approval which may take time

## Recommended Setup Order

1. **Start with YouTube** - Easiest and free
2. **Add Instagram** - If you already have credentials
3. **Add TikTok** - If you need TikTok influencers
4. **Add X** - Only if budget allows ($100/month)

## Support

- 📖 [Full Documentation](./MULTI_PLATFORM_SEARCH.md)
- 🔧 [Implementation Details](./MULTI_PLATFORM_IMPLEMENTATION.md)
- 💬 Check browser console for detailed error messages

---

**Estimated Setup Time**: 5-30 minutes depending on platforms chosen
