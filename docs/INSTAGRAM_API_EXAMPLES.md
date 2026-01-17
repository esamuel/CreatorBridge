# Instagram Graph API - Advanced Usage Examples

This document provides practical examples of using the Instagram Graph API to fetch comprehensive influencer data.

## Basic Setup

```typescript
const INSTAGRAM_GRAPH_BASE_URL = "https://graph.facebook.com/v19.0";
const ACCESS_TOKEN = process.env.INSTAGRAM_GRAPH_ACCESS_TOKEN;
const IG_USER_ID = process.env.INSTAGRAM_GRAPH_USER_ID;
```

## 1. Basic Profile Lookup (Business Discovery)

Search for any Instagram Business/Creator account:

```typescript
async function getBasicProfile(username: string) {
  const fields = [
    "id",
    "username",
    "name",
    "biography",
    "profile_picture_url",
    "followers_count",
    "follows_count",
    "media_count",
    "website"
  ].join(",");

  const url = `${INSTAGRAM_GRAPH_BASE_URL}/${IG_USER_ID}?` +
    `fields=business_discovery.username(${username}){${fields}}&` +
    `access_token=${ACCESS_TOKEN}`;

  const response = await fetch(url);
  const data = await response.json();
  
  return data.business_discovery;
}

// Usage
const profile = await getBasicProfile("instagram");
console.log(profile);
```

**Returns:**
```json
{
  "id": "17841400008460056",
  "username": "instagram",
  "name": "Instagram",
  "biography": "Discover what's new on Instagram 📸",
  "profile_picture_url": "https://...",
  "followers_count": 650000000,
  "follows_count": 0,
  "media_count": 7500,
  "website": "https://about.instagram.com"
}
```

## 2. Profile with Recent Media

Get profile data plus last 25 posts with engagement metrics:

```typescript
async function getProfileWithMedia(username: string) {
  const fields = [
    "id",
    "username",
    "name",
    "biography",
    "profile_picture_url",
    "followers_count",
    "follows_count",
    "media_count",
    "website",
    // Fetch recent media with all available metrics
    "media.limit(25){" +
      "id," +
      "caption," +
      "media_type," +
      "media_url," +
      "permalink," +
      "timestamp," +
      "like_count," +
      "comments_count," +
      "is_comment_enabled" +
    "}"
  ].join(",");

  const url = `${INSTAGRAM_GRAPH_BASE_URL}/${IG_USER_ID}?` +
    `fields=business_discovery.username(${username}){${fields}}&` +
    `access_token=${ACCESS_TOKEN}`;

  const response = await fetch(url);
  const data = await response.json();
  
  return data.business_discovery;
}

// Usage
const profileWithPosts = await getProfileWithMedia("cristiano");
console.log(`${profileWithPosts.username} has ${profileWithPosts.media.data.length} recent posts`);
```

**Returns:**
```json
{
  "username": "cristiano",
  "followers_count": 600000000,
  "media": {
    "data": [
      {
        "id": "18012345678901234",
        "caption": "Great game! ⚽️",
        "media_type": "IMAGE",
        "media_url": "https://...",
        "permalink": "https://www.instagram.com/p/ABC123/",
        "timestamp": "2026-01-15T10:30:00+0000",
        "like_count": 5000000,
        "comments_count": 50000
      }
      // ... more posts
    ]
  }
}
```

## 3. Calculate Engagement Rate

Calculate accurate engagement rate from real post data:

```typescript
function calculateEngagementRate(media: any[], followers: number): number {
  if (!media || media.length === 0 || !followers) return 0;

  let totalEngagement = 0;
  let validPosts = 0;

  for (const post of media) {
    const likes = post.like_count || 0;
    const comments = post.comments_count || 0;
    const engagement = likes + comments;

    if (engagement > 0) {
      totalEngagement += engagement;
      validPosts++;
    }
  }

  if (validPosts === 0) return 0;

  // Average engagement per post / followers * 100
  const avgEngagement = totalEngagement / validPosts;
  const engagementRate = (avgEngagement / followers) * 100;

  return Math.round(engagementRate * 100) / 100; // 2 decimal places
}

// Usage
const profile = await getProfileWithMedia("mrbeast");
const engagementRate = calculateEngagementRate(
  profile.media.data,
  profile.followers_count
);
console.log(`Engagement Rate: ${engagementRate}%`);
```

## 4. Get Your Own Account Insights

Access detailed insights for your own Instagram Business account:

```typescript
async function getAccountInsights(period: "day" | "week" | "days_28" = "day") {
  const metrics = [
    "impressions",
    "reach",
    "profile_views",
    "website_clicks",
    "email_contacts",
    "phone_call_clicks",
    "text_message_clicks",
    "get_directions_clicks"
  ].join(",");

  const url = `${INSTAGRAM_GRAPH_BASE_URL}/${IG_USER_ID}/insights?` +
    `metric=${metrics}&` +
    `period=${period}&` +
    `access_token=${ACCESS_TOKEN}`;

  const response = await fetch(url);
  const data = await response.json();
  
  return data.data;
}

// Usage
const insights = await getAccountInsights("week");
console.log(insights);
```

**Returns:**
```json
{
  "data": [
    {
      "name": "impressions",
      "period": "week",
      "values": [
        {
          "value": 125000,
          "end_time": "2026-01-15T08:00:00+0000"
        }
      ]
    },
    {
      "name": "reach",
      "period": "week",
      "values": [
        {
          "value": 95000,
          "end_time": "2026-01-15T08:00:00+0000"
        }
      ]
    }
    // ... more metrics
  ]
}
```

## 5. Get Media Insights (Your Own Posts)

Get detailed insights for your own posts:

```typescript
async function getMediaInsights(mediaId: string) {
  const metrics = [
    "engagement",
    "impressions",
    "reach",
    "saved",
    "video_views", // For videos only
    "shares"
  ].join(",");

  const url = `${INSTAGRAM_GRAPH_BASE_URL}/${mediaId}/insights?` +
    `metric=${metrics}&` +
    `access_token=${ACCESS_TOKEN}`;

  const response = await fetch(url);
  const data = await response.json();
  
  return data.data;
}

// First get your media
async function getMyRecentPosts() {
  const url = `${INSTAGRAM_GRAPH_BASE_URL}/${IG_USER_ID}/media?` +
    `fields=id,caption,media_type,permalink,timestamp,like_count,comments_count&` +
    `limit=10&` +
    `access_token=${ACCESS_TOKEN}`;

  const response = await fetch(url);
  const data = await response.json();
  
  return data.data;
}

// Usage
const myPosts = await getMyRecentPosts();
const firstPost = myPosts[0];
const insights = await getMediaInsights(firstPost.id);
console.log(`Post insights:`, insights);
```

**Returns:**
```json
{
  "data": [
    {
      "name": "engagement",
      "period": "lifetime",
      "values": [{ "value": 15000 }]
    },
    {
      "name": "impressions",
      "period": "lifetime",
      "values": [{ "value": 250000 }]
    },
    {
      "name": "reach",
      "period": "lifetime",
      "values": [{ "value": 180000 }]
    },
    {
      "name": "saved",
      "period": "lifetime",
      "values": [{ "value": 3500 }]
    }
  ]
}
```

## 6. Get Audience Demographics (Your Own Account)

Get detailed audience insights:

```typescript
async function getAudienceDemographics() {
  const metrics = [
    "audience_gender_age",
    "audience_city",
    "audience_country",
    "audience_locale"
  ].join(",");

  const url = `${INSTAGRAM_GRAPH_BASE_URL}/${IG_USER_ID}/insights?` +
    `metric=${metrics}&` +
    `period=lifetime&` +
    `access_token=${ACCESS_TOKEN}`;

  const response = await fetch(url);
  const data = await response.json();
  
  return data.data;
}

// Usage
const demographics = await getAudienceDemographics();
console.log(demographics);
```

**Returns:**
```json
{
  "data": [
    {
      "name": "audience_gender_age",
      "period": "lifetime",
      "values": [
        {
          "value": {
            "M.18-24": 15000,
            "M.25-34": 25000,
            "F.18-24": 20000,
            "F.25-34": 30000
          }
        }
      ]
    },
    {
      "name": "audience_city",
      "period": "lifetime",
      "values": [
        {
          "value": {
            "New York, NY": 5000,
            "Los Angeles, CA": 4500,
            "London, England": 3000
          }
        }
      ]
    }
  ]
}
```

## 7. Get Hashtag Data

Search for top media using a specific hashtag:

```typescript
async function searchHashtag(hashtag: string) {
  // First, get the hashtag ID
  const searchUrl = `${INSTAGRAM_GRAPH_BASE_URL}/ig_hashtag_search?` +
    `user_id=${IG_USER_ID}&` +
    `q=${hashtag}&` +
    `access_token=${ACCESS_TOKEN}`;

  const searchResponse = await fetch(searchUrl);
  const searchData = await searchResponse.json();
  
  if (!searchData.data || searchData.data.length === 0) {
    return null;
  }

  const hashtagId = searchData.data[0].id;

  // Get top media for this hashtag
  const mediaUrl = `${INSTAGRAM_GRAPH_BASE_URL}/${hashtagId}/top_media?` +
    `user_id=${IG_USER_ID}&` +
    `fields=id,caption,media_type,media_url,permalink,timestamp,like_count,comments_count&` +
    `access_token=${ACCESS_TOKEN}`;

  const mediaResponse = await fetch(mediaUrl);
  const mediaData = await mediaResponse.json();
  
  return mediaData.data;
}

// Usage
const topPosts = await searchHashtag("travel");
console.log(`Top posts for #travel:`, topPosts);
```

## 8. Batch Requests (Optimize API Calls)

Fetch multiple profiles in a single request:

```typescript
async function batchProfileLookup(usernames: string[]) {
  const batch = usernames.map((username, index) => ({
    method: "GET",
    relative_url: `${IG_USER_ID}?fields=business_discovery.username(${username}){id,username,followers_count,media_count}`,
    name: `profile_${index}`
  }));

  const url = `${INSTAGRAM_GRAPH_BASE_URL}?access_token=${ACCESS_TOKEN}`;
  
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ batch })
  });

  const data = await response.json();
  return data;
}

// Usage
const profiles = await batchProfileLookup([
  "instagram",
  "cristiano",
  "mrbeast"
]);
```

## 9. Error Handling

Proper error handling for common issues:

```typescript
async function safeProfileLookup(username: string) {
  try {
    const profile = await getBasicProfile(username);
    return { success: true, data: profile };
  } catch (error: any) {
    const errorData = error.response?.data?.error;
    
    if (errorData?.code === 100) {
      // Invalid parameter
      return { 
        success: false, 
        error: "Invalid username or account not found" 
      };
    } else if (errorData?.code === 4) {
      // Rate limit
      return { 
        success: false, 
        error: "Rate limit exceeded. Try again later." 
      };
    } else if (errorData?.code === 190) {
      // Invalid token
      return { 
        success: false, 
        error: "Access token expired. Please refresh." 
      };
    } else if (errorData?.code === 200) {
      // Permission error
      return { 
        success: false, 
        error: "Missing required permissions" 
      };
    }
    
    return { 
      success: false, 
      error: "Unknown error occurred" 
    };
  }
}
```

## 10. Rate Limit Management

Implement rate limit tracking:

```typescript
class InstagramAPIClient {
  private callCount = 0;
  private resetTime = Date.now() + 3600000; // 1 hour from now

  async makeRequest(url: string) {
    // Check rate limit
    if (Date.now() > this.resetTime) {
      this.callCount = 0;
      this.resetTime = Date.now() + 3600000;
    }

    if (this.callCount >= 200) {
      const waitTime = this.resetTime - Date.now();
      throw new Error(`Rate limit exceeded. Reset in ${Math.ceil(waitTime / 60000)} minutes`);
    }

    this.callCount++;
    
    const response = await fetch(url);
    return response.json();
  }

  getRemainingCalls() {
    return 200 - this.callCount;
  }
}

// Usage
const client = new InstagramAPIClient();
console.log(`Remaining calls: ${client.getRemainingCalls()}`);
```

## Best Practices

### 1. Cache Aggressively
```typescript
const cache = new Map<string, { data: any; expires: number }>();

async function getCachedProfile(username: string, ttl = 3600000) {
  const cached = cache.get(username);
  
  if (cached && cached.expires > Date.now()) {
    return cached.data;
  }

  const profile = await getBasicProfile(username);
  cache.set(username, {
    data: profile,
    expires: Date.now() + ttl
  });

  return profile;
}
```

### 2. Use Field Expansion
Request only the fields you need:
```typescript
// ❌ Bad - requests everything
const fields = "id,username,name,biography,...";

// ✅ Good - only what you need
const fields = "username,followers_count";
```

### 3. Implement Retry Logic
```typescript
async function fetchWithRetry(url: string, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch(url);
      if (response.ok) return response.json();
      
      if (response.status === 429) {
        // Rate limit - wait and retry
        await new Promise(resolve => setTimeout(resolve, 2000 * (i + 1)));
        continue;
      }
      
      throw new Error(`HTTP ${response.status}`);
    } catch (error) {
      if (i === retries - 1) throw error;
    }
  }
}
```

## Common Limitations

1. **Business Discovery Only**: Can only search Business/Creator accounts, not personal accounts
2. **Rate Limits**: 200 calls/hour per user, 4800 calls/day per app
3. **Token Expiration**: Long-lived tokens expire after 60 days
4. **Insights Access**: Only available for your own account (without App Review)
5. **Historical Data**: Limited to recent posts (typically last 25-100)

## Useful Resources

- **Graph API Explorer**: https://developers.facebook.com/tools/explorer
- **API Documentation**: https://developers.facebook.com/docs/instagram-api
- **Insights Reference**: https://developers.facebook.com/docs/instagram-api/reference/ig-user/insights
- **Error Codes**: https://developers.facebook.com/docs/graph-api/using-graph-api/error-handling
