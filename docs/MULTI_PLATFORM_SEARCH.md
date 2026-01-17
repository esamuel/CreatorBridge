# Multi-Platform Influencer Search

CreatorBridge now supports influencer search across **four major platforms**:
- 🟣 **Instagram**
- ⚫ **TikTok**
- 🔴 **YouTube**
- ⚫ **X (Twitter)**

## Overview

The platform uses dedicated API adapters for each social media platform to fetch real-time influencer data. When you search for an influencer by their @username, the system automatically queries the appropriate platform's API and stores the results in your database.

## Platform Support

### Instagram
- **API**: Instagram Graph API
- **Search Method**: Business Discovery
- **Required Credentials**:
  - `INSTAGRAM_GRAPH_ACCESS_TOKEN`
  - `INSTAGRAM_GRAPH_USER_ID`
- **Metrics Available**:
  - Followers, Following, Posts
  - Profile info, Bio, Avatar
  - Business account status
  - Website URL

### TikTok
- **API**: TikTok Research API / TikTok for Developers
- **Search Method**: User Info endpoint
- **Required Credentials**:
  - `TIKTOK_ACCESS_TOKEN`
- **Metrics Available**:
  - Followers, Following, Videos
  - Likes, Engagement Rate
  - Profile info, Bio, Avatar
  - Verification status

### YouTube
- **API**: YouTube Data API v3
- **Search Method**: Channels endpoint (supports username, handle, and search)
- **Required Credentials**:
  - `YOUTUBE_API_KEY`
- **Metrics Available**:
  - Subscribers, Videos, Total Views
  - Engagement Rate (calculated)
  - Channel info, Description, Avatar
  - Custom URL

### X (Twitter)
- **API**: Twitter API v2
- **Search Method**: Users lookup by username
- **Required Credentials**:
  - `X_BEARER_TOKEN`
- **Metrics Available**:
  - Followers, Following, Tweets
  - Profile info, Bio, Avatar
  - Verification status
  - Website URL

## How to Use

### 1. Set Up API Credentials

Copy `.env.example` to `.env.local` and add your API credentials:

```bash
cp .env.example .env.local
```

Then edit `.env.local` and add your credentials for each platform you want to use.

### 2. Search for Influencers

1. Go to the **Search** page
2. Select a platform from the dropdown (Instagram, TikTok, YouTube, or X)
3. Enter a search query:
   - **@username** - Fetches data directly from the platform API
   - **Keywords** - Searches your local database
   - **#hashtags** - Searches by hashtags in your database

### 3. View Results

- Results are displayed in a card grid
- Each card shows key metrics (followers, engagement, etc.)
- Click "View Report" to see detailed analytics
- Click "Save" to add influencers to your lists

## API Setup Guides

### Instagram Graph API

1. Create a Facebook App at [developers.facebook.com](https://developers.facebook.com)
2. Add Instagram Graph API product
3. Get a User Access Token with `instagram_basic` and `instagram_manage_insights` permissions
4. Get your Instagram Business Account ID
5. Add to `.env.local`:
   ```
   INSTAGRAM_GRAPH_ACCESS_TOKEN=your_token_here
   INSTAGRAM_GRAPH_USER_ID=your_ig_user_id_here
   ```

### TikTok API

1. Register at [developers.tiktok.com](https://developers.tiktok.com)
2. Create an app and request access to TikTok for Developers
3. Generate an access token
4. Add to `.env.local`:
   ```
   TIKTOK_ACCESS_TOKEN=your_token_here
   ```

### YouTube Data API

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project
3. Enable YouTube Data API v3
4. Create credentials (API Key)
5. Add to `.env.local`:
   ```
   YOUTUBE_API_KEY=your_api_key_here
   ```

### X (Twitter) API

1. Apply for access at [developer.twitter.com](https://developer.twitter.com)
2. Create a new app
3. Generate a Bearer Token (requires Elevated access for v2)
4. Add to `.env.local`:
   ```
   X_BEARER_TOKEN=your_bearer_token_here
   ```

## Architecture

### Provider Adapters

Each platform has a dedicated adapter in `src/lib/providers/`:
- `instagram.ts` - Instagram Graph API adapter
- `tiktok.ts` - TikTok API adapter
- `youtube.ts` - YouTube Data API adapter
- `x.ts` - X (Twitter) API adapter

All adapters implement the `InfluencerProviderAdapter` interface:

```typescript
interface InfluencerProviderAdapter {
  provider: string;
  platforms: InfluencerPlatform[];
  search: (query: ProviderSearchQuery) => Promise<ProviderSearchResult>;
  fetchByExternalId?: (externalId: string) => Promise<ProviderInfluencer | null>;
}
```

### Data Sources

When you first search on a platform, the system automatically creates a "data source" record that tracks:
- Provider name (e.g., `instagram_graph`, `tiktok_api`)
- Platform (e.g., `instagram`, `tiktok`)
- Status (active/inactive)
- Last sync timestamp

### Search Flow

1. **User enters @username** → System detects platform from UI selection
2. **Check data source** → Ensures provider is configured
3. **Remote API call** → Fetches data from platform API via `/api/influencers/search/remote`
4. **Upsert to database** → Stores/updates influencer in local database
5. **Local search** → Queries database and returns results to UI

## Database Schema

The `influencers` table supports all platforms with a `platform` enum:

```sql
CREATE TYPE influencer_platform AS ENUM ('instagram', 'tiktok', 'youtube', 'x');
```

Key fields:
- `platform` - Which platform this influencer is from
- `external_id` - Platform-specific user ID
- `username` - Platform username
- `followers`, `engagement_rate`, etc. - Metrics
- `data_source` - Which provider fetched this data

## Rate Limits & Costs

Be aware of API rate limits and costs:

- **Instagram Graph API**: 200 calls/hour (per user token)
- **TikTok API**: Varies by access level
- **YouTube Data API**: 10,000 quota units/day (search = 100 units)
- **X API**: 
  - Essential: 500,000 tweets/month
  - Elevated: Higher limits

## Troubleshooting

### "Data sources not ready" error
- Check that your API credentials are set in `.env.local`
- Restart your dev server after adding credentials
- Check the browser console for specific error messages

### No results found
- Verify the username exists on the platform
- Try searching without the @ symbol
- Check API credentials are valid
- Review API quota/rate limits

### Platform-specific issues

**Instagram**: Requires a Business or Creator account to use Business Discovery
**TikTok**: May require special API access approval
**YouTube**: Channels must be public
**X**: Requires Elevated access for user lookup endpoint

## Future Enhancements

Planned features:
- Bulk username import
- Automated data refresh
- Historical metrics tracking
- Cross-platform influencer matching
- Advanced filtering by platform-specific metrics

## Support

For issues or questions:
1. Check the API provider's documentation
2. Review the adapter code in `src/lib/providers/`
3. Check the browser console for error messages
4. Verify your API credentials and quotas
