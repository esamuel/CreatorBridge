# RapidAPI Instagram Integration Guide

## Overview

RapidAPI provides several Instagram data APIs that offer **real, comprehensive data** without the limitations of Instagram Graph API. This is a cost-effective solution for getting started with real influencer data.

## Recommended APIs on RapidAPI

### 1. **Instagram Scraper API** (Best for MVP)
- **Provider**: RapidAPI Hub
- **Cost**: 
  - Free: 100 requests/month
  - Basic: $10/month - 1,000 requests
  - Pro: $30/month - 10,000 requests
  - Ultra: $100/month - 100,000 requests
- **What you get**: Full profile data, posts, stories, reels, followers, following

### 2. **Instagram Bulk Profile Scraper**
- **Provider**: RapidAPI Hub
- **Cost**: $15/month - 5,000 profiles
- **What you get**: Bulk profile scraping, faster for large datasets

### 3. **Instagram Data API**
- **Provider**: RapidAPI Hub
- **Cost**: $20/month - 2,000 requests
- **What you get**: Profile data + audience insights + hashtag search

---

## Setup Instructions

### Step 1: Get RapidAPI Key

1. Go to https://rapidapi.com/
2. Sign up for a free account
3. Subscribe to "Instagram Scraper API" (start with free tier)
4. Copy your API key from the dashboard

### Step 2: Add to Environment Variables

Add to your `.env.local`:

```bash
RAPIDAPI_KEY=your_rapidapi_key_here
RAPIDAPI_INSTAGRAM_HOST=instagram-scraper-api2.p.rapidapi.com
```

### Step 3: Test the API

```bash
curl --request GET \
  --url 'https://instagram-scraper-api2.p.rapidapi.com/v1/info?username_or_id_or_url=instagram' \
  --header 'X-RapidAPI-Host: instagram-scraper-api2.p.rapidapi.com' \
  --header 'X-RapidAPI-Key: YOUR_KEY_HERE'
```

---

## API Endpoints

### 1. Get Profile Information

```typescript
GET /v1/info?username_or_id_or_url={username}

// Example Response:
{
  "id": "25025320",
  "username": "instagram",
  "full_name": "Instagram",
  "biography": "Discover what's new on Instagram 📸",
  "profile_pic_url": "https://...",
  "profile_pic_url_hd": "https://...",
  "follower_count": 650000000,
  "following_count": 0,
  "media_count": 7500,
  "is_verified": true,
  "is_business_account": true,
  "business_category_name": "Social Media Company",
  "category": "Social Media Company",
  "external_url": "https://about.instagram.com",
  "public_email": "press@instagram.com",
  "contact_phone_number": null,
  "is_private": false,
  "has_ar_effects": false,
  "has_clips": true,
  "has_guides": true,
  "has_channel": false,
  "highlight_reel_count": 0,
  "has_igtv_series": false,
  "total_igtv_videos": 0,
  "has_videos": true,
  "total_clips_count": 1234
}
```

### 2. Get User Posts

```typescript
GET /v1/posts?username_or_id_or_url={username}&url_embed_safe=true

// Returns array of posts with:
{
  "items": [
    {
      "id": "3012345678901234567",
      "code": "ABC123",
      "taken_at": 1705392000,
      "like_count": 5000000,
      "comment_count": 50000,
      "play_count": 10000000, // for videos
      "caption": "Post caption here...",
      "media_type": 1, // 1=photo, 2=video, 8=carousel
      "image_versions": {
        "items": [
          {
            "url": "https://...",
            "width": 1080,
            "height": 1080
          }
        ]
      },
      "video_url": "https://...", // if video
      "view_count": 10000000,
      "location": {
        "name": "New York, New York",
        "lat": 40.7128,
        "lng": -74.0060
      }
    }
  ],
  "more_available": true,
  "next_max_id": "cursor_token_here"
}
```

### 3. Get Followers List

```typescript
GET /v1/followers?username_or_id_or_url={username}&amount=50

// Returns:
{
  "users": [
    {
      "pk": "123456789",
      "username": "follower_username",
      "full_name": "Follower Name",
      "profile_pic_url": "https://...",
      "is_verified": false,
      "follower_count": 1234,
      "following_count": 567
    }
  ],
  "next_max_id": "cursor_for_pagination"
}
```

### 4. Get Following List

```typescript
GET /v1/following?username_or_id_or_url={username}&amount=50
```

### 5. Search Users

```typescript
GET /v1/search?query={search_term}

// Returns matching profiles
```

### 6. Get Hashtag Posts

```typescript
GET /v1/hashtag?hashtag={tag}&amount=50

// Returns posts using the hashtag
```

### 7. Get Location Posts

```typescript
GET /v1/location?location_id={id}&amount=50
```

---

## Integration Code

I'll create a new provider adapter for RapidAPI Instagram:

### File: `src/lib/providers/rapidapi-instagram.ts`

```typescript
import type { InfluencerProviderAdapter, ProviderInfluencer, ProviderSearchQuery, ProviderSearchResult } from "@/lib/providers/types";

const RAPIDAPI_BASE_URL = "https://instagram-scraper-api2.p.rapidapi.com/v1";

interface RapidAPIProfile {
  id: string;
  username: string;
  full_name: string;
  biography: string;
  profile_pic_url: string;
  profile_pic_url_hd: string;
  follower_count: number;
  following_count: number;
  media_count: number;
  is_verified: boolean;
  is_business_account: boolean;
  business_category_name?: string;
  external_url?: string;
  public_email?: string;
  contact_phone_number?: string;
  is_private: boolean;
}

interface RapidAPIPost {
  id: string;
  code: string;
  taken_at: number;
  like_count: number;
  comment_count: number;
  play_count?: number;
  caption?: string;
  media_type: number;
}

async function makeRapidAPIRequest(endpoint: string, params: Record<string, string> = {}) {
  const apiKey = process.env.RAPIDAPI_KEY;
  const apiHost = process.env.RAPIDAPI_INSTAGRAM_HOST || "instagram-scraper-api2.p.rapidapi.com";

  if (!apiKey) {
    throw new Error("RAPIDAPI_KEY environment variable is not set");
  }

  const url = new URL(`${RAPIDAPI_BASE_URL}${endpoint}`);
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, value);
  });

  const response = await fetch(url.toString(), {
    method: "GET",
    headers: {
      "X-RapidAPI-Key": apiKey,
      "X-RapidAPI-Host": apiHost,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`RapidAPI request failed: ${response.status} - ${errorText}`);
  }

  return response.json();
}

async function fetchProfileWithPosts(username: string): Promise<ProviderInfluencer | null> {
  try {
    // Get profile info
    const profile: RapidAPIProfile = await makeRapidAPIRequest("/info", {
      username_or_id_or_url: username,
    });

    // Get recent posts for engagement calculation
    const postsData = await makeRapidAPIRequest("/posts", {
      username_or_id_or_url: username,
      url_embed_safe: "true",
    });

    const posts: RapidAPIPost[] = postsData.items || [];

    // Calculate engagement metrics
    const followers = profile.follower_count || 0;
    let totalLikes = 0;
    let totalComments = 0;
    let validPosts = 0;

    for (const post of posts.slice(0, 20)) {
      if (post.like_count > 0) {
        totalLikes += post.like_count;
        totalComments += post.comment_count || 0;
        validPosts++;
      }
    }

    const avgLikes = validPosts > 0 ? Math.round(totalLikes / validPosts) : 0;
    const avgComments = validPosts > 0 ? Math.round(totalComments / validPosts) : 0;
    const engagementRate = followers > 0 && validPosts > 0
      ? ((totalLikes + totalComments) / validPosts / followers) * 100
      : 0;

    // Auto-detect niches from bio
    const niches = detectNichesFromBio(profile.biography || "");

    return {
      external_id: profile.id,
      platform: "instagram",
      username: profile.username,
      full_name: profile.full_name || null,
      avatar_url: profile.profile_pic_url_hd || profile.profile_pic_url || null,
      bio: profile.biography || null,
      followers: followers,
      following: profile.following_count || null,
      posts_count: profile.media_count || null,
      website_url: profile.external_url || null,
      engagement_rate: Math.round(engagementRate * 100) / 100,
      avg_likes: avgLikes,
      avg_comments: avgComments,
      is_verified: profile.is_verified || false,
      niches,
      raw: {
        provider: "rapidapi_instagram",
        profile_url: `https://www.instagram.com/${profile.username}/`,
        profile,
        recent_posts: posts.slice(0, 10),
        engagement_metrics: {
          engagement_rate: engagementRate,
          avg_likes: avgLikes,
          avg_comments: avgComments,
          posts_analyzed: validPosts,
        },
      },
    };
  } catch (error) {
    console.error(`Failed to fetch profile ${username}:`, error);
    return null;
  }
}

function detectNichesFromBio(bio: string): string[] {
  const niches = new Set<string>();
  const lowerBio = bio.toLowerCase();

  const nicheKeywords: Record<string, string[]> = {
    fashion: ["fashion", "style", "ootd", "outfit"],
    beauty: ["beauty", "makeup", "skincare"],
    fitness: ["fitness", "gym", "workout", "training"],
    travel: ["travel", "wanderlust", "explore"],
    food: ["food", "foodie", "chef", "cooking"],
    lifestyle: ["lifestyle", "blogger", "vlogger"],
    tech: ["tech", "technology", "gadget"],
    gaming: ["gaming", "gamer", "streamer"],
    photography: ["photography", "photographer", "photo"],
    music: ["music", "musician", "artist"],
  };

  for (const [niche, keywords] of Object.entries(nicheKeywords)) {
    for (const keyword of keywords) {
      if (lowerBio.includes(keyword)) {
        niches.add(niche);
        break;
      }
    }
  }

  return niches.size > 0 ? Array.from(niches) : ["lifestyle"];
}

async function searchInstagram(query: ProviderSearchQuery): Promise<ProviderSearchResult> {
  const rawQuery = (query.query || "").trim();
  
  if (!rawQuery) {
    throw new Error("Search query is required");
  }

  // Direct username search
  if (rawQuery.startsWith("@")) {
    const username = rawQuery.slice(1);
    const profile = await fetchProfileWithPosts(username);
    return { influencers: profile ? [profile] : [] };
  }

  // Hashtag search
  if (rawQuery.startsWith("#")) {
    const hashtag = rawQuery.slice(1);
    const hashtagData = await makeRapidAPIRequest("/hashtag", {
      hashtag,
      amount: "50",
    });

    const posts = hashtagData.items || [];
    const usernames = new Set<string>();
    
    // Extract unique usernames from posts
    for (const post of posts) {
      if (post.user?.username) {
        usernames.add(post.user.username);
      }
    }

    // Fetch profiles for unique users
    const limit = query.limit || 10;
    const profiles: ProviderInfluencer[] = [];
    
    for (const username of Array.from(usernames).slice(0, limit)) {
      const profile = await fetchProfileWithPosts(username);
      if (profile) {
        profiles.push(profile);
      }
      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 200));
    }

    return { influencers: profiles };
  }

  // Keyword search
  const searchData = await makeRapidAPIRequest("/search", {
    query: rawQuery,
  });

  const users = searchData.users || [];
  const limit = query.limit || 10;
  const profiles: ProviderInfluencer[] = [];

  for (const user of users.slice(0, limit)) {
    if (user.username) {
      const profile = await fetchProfileWithPosts(user.username);
      if (profile) {
        profiles.push(profile);
      }
      await new Promise(resolve => setTimeout(resolve, 200));
    }
  }

  return { influencers: profiles };
}

export const rapidAPIInstagramAdapter: InfluencerProviderAdapter = {
  provider: "rapidapi_instagram",
  platforms: ["instagram"],
  search: searchInstagram,
};
```

---

## Next Steps

1. **Get your RapidAPI key** from https://rapidapi.com/
2. **Add to `.env.local`**:
   ```bash
   RAPIDAPI_KEY=your_key_here
   ```
3. **I'll integrate it** into your codebase
4. **Test with free tier** (100 requests/month)
5. **Upgrade if needed** ($10/month for 1,000 requests)

---

## Cost Comparison

| Tier | Monthly Cost | Requests | Cost per Profile |
|------|-------------|----------|------------------|
| Free | $0 | 100 | $0 |
| Basic | $10 | 1,000 | $0.01 |
| Pro | $30 | 10,000 | $0.003 |
| Ultra | $100 | 100,000 | $0.001 |

**vs Modash**: $299/month for 500 profiles = $0.60 per profile

**RapidAPI is 60x cheaper!** 🎉

---

## Limitations

⚠️ **What RapidAPI doesn't provide:**
- Audience demographics (age, gender, location)
- Fake follower detection
- Historical growth data
- Brand affinity data

✅ **What you DO get:**
- Real follower counts
- Engagement metrics (likes, comments)
- Recent posts
- Contact information (if public)
- Verified status
- Bio and profile data

This is perfect for **MVP and early growth**. You can always add Modash later for advanced analytics.

Ready to integrate?
