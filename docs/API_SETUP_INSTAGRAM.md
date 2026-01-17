# Instagram Graph API Setup Guide - Complete Data Access

## Overview
The Instagram Graph API provides comprehensive access to Instagram Business and Creator account data. This guide will help you set up **full API access** to get all available data including insights, engagement metrics, media analytics, and audience demographics.

## Prerequisites
- A Facebook account
- An Instagram Business or Creator account
- A Facebook Page connected to your Instagram account
- App Review approval for advanced permissions (optional, for production)

## Quick Start (5 minutes)

### 1. Create a Facebook App
Visit: https://developers.facebook.com/apps

1. Click **"Create App"**
2. Select **"Business"** as the app type
3. Fill in app details:
   - **App name**: "CreatorBridge"
   - **Contact email**: your email
   - **App Purpose**: "Analytics & Insights"
4. Click **"Create App"**

### 2. Add Instagram Graph API Product
1. In your app dashboard, scroll to **"Add Products"**
2. Find **"Instagram Graph API"** and click **"Set Up"**
3. This enables Instagram API endpoints for your app

### 3. Configure App Settings

#### Add Platform
1. Go to **Settings** → **Basic**
2. Scroll to **"Add Platform"**
3. Select **"Website"**
4. Add your website URL: `http://localhost:3000` (for development)
5. Save changes

#### Add Privacy Policy & Terms (Required for App Review)
1. In **Settings** → **Basic**
2. Add **Privacy Policy URL** and **Terms of Service URL**
3. These are required for advanced permissions

### 4. Get Your Instagram Business Account ID

#### Method 1: Using Graph API Explorer (Recommended)
1. Go to: https://developers.facebook.com/tools/explorer
2. Select your app from the **"Meta App"** dropdown
3. Click **"Generate Access Token"**
4. Grant permissions (select ALL for full access):
   - ✅ `instagram_basic`
   - ✅ `instagram_manage_insights`
   - ✅ `instagram_manage_comments`
   - ✅ `instagram_manage_messages`
   - ✅ `instagram_content_publish`
   - ✅ `pages_read_engagement`
   - ✅ `pages_show_list`
   - ✅ `pages_read_user_content`
5. In the query field, enter: `me/accounts?fields=instagram_business_account,name,access_token`
6. Click **"Submit"**
7. Find your Facebook Page in the response
8. Copy the `instagram_business_account.id` field
9. **Important**: Also copy the Page's `access_token` (this is your Page Access Token)

#### Method 2: Direct API Call
```bash
# First get your Facebook Pages
curl -X GET "https://graph.facebook.com/v19.0/me/accounts?access_token=YOUR_USER_TOKEN"

# Then get the Instagram Business Account ID from the page
curl -X GET "https://graph.facebook.com/v19.0/PAGE_ID?fields=instagram_business_account&access_token=PAGE_ACCESS_TOKEN"
```

### 5. Generate a Long-Lived Access Token

#### Option A: Exchange User Token for Long-Lived Token
```bash
curl -X GET "https://graph.facebook.com/v19.0/oauth/access_token?\
grant_type=fb_exchange_token&\
client_id=YOUR_APP_ID&\
client_secret=YOUR_APP_SECRET&\
fb_exchange_token=SHORT_LIVED_USER_TOKEN"
```

#### Option B: Get Long-Lived Page Token (Recommended for Instagram)
```bash
# First exchange for long-lived user token (as above)
# Then get the long-lived page token
curl -X GET "https://graph.facebook.com/v19.0/PAGE_ID?fields=access_token&access_token=LONG_LIVED_USER_TOKEN"
```

**Pro Tip**: Page Access Tokens don't expire as long as the user token is valid!

### 6. Add to .env.local

```bash
# Instagram Graph API
INSTAGRAM_GRAPH_ACCESS_TOKEN=your_long_lived_page_token_here
INSTAGRAM_GRAPH_USER_ID=your_instagram_business_account_id_here

# Optional: For advanced features
FACEBOOK_APP_ID=your_app_id
FACEBOOK_APP_SECRET=your_app_secret
```

### 7. Test It!

1. Restart your dev server: `npm run dev`
2. Go to http://localhost:3000/app/search
3. Select **"Instagram"** from the platform dropdown
4. Search for: `@instagram` or `@cristiano` or `@mrbeast`
5. You should see comprehensive results with all available data!

## 📊 What Data You Can Access

### Basic Profile Data (No App Review Required)
- ✅ Username, Name, Biography
- ✅ Profile Picture URL
- ✅ Follower Count
- ✅ Following Count (for your own account)
- ✅ Media Count (total posts)
- ✅ Website URL
- ✅ Account Type (Business/Creator)

### Media & Content Data
- ✅ Recent Posts (images, videos, carousels)
- ✅ Post Captions & Timestamps
- ✅ Media Type & URLs
- ✅ Permalink URLs
- ✅ Hashtags Used
- ✅ Tagged Users
- ✅ Comments Count
- ✅ Likes Count

### Insights & Analytics (Requires `instagram_manage_insights`)
- ✅ **Profile Insights** (7, 28, or 90 days):
  - Impressions
  - Reach
  - Profile Views
  - Website Clicks
  - Email Contacts
  - Phone Call Clicks
  - Get Directions Clicks
  - Text Message Clicks
  
- ✅ **Media Insights** (per post):
  - Engagement (likes + comments + saves + shares)
  - Impressions
  - Reach
  - Saved Count
  - Video Views (for videos)
  - Carousel Album Engagement
  
- ✅ **Audience Insights**:
  - Follower Demographics (age, gender, location)
  - Online Times (when followers are active)
  - Top Cities & Countries

### Story Data (Requires `instagram_manage_insights`)
- ✅ Story Media
- ✅ Story Insights (impressions, reach, replies, exits)
- ✅ Story Stickers & Interactions

### Hashtag Data
- ✅ Hashtag Search
- ✅ Top Media for Hashtags
- ✅ Recent Media for Hashtags

### Comments & Engagement
- ✅ Comments on Media
- ✅ Replies to Comments
- ✅ Comment Moderation
- ✅ Hide/Unhide Comments

## 🔐 Permissions Explained

| Permission | What It Unlocks | App Review Required? |
|------------|----------------|---------------------|
| `instagram_basic` | Basic profile info, media list | ❌ No (Development Mode) |
| `instagram_manage_insights` | All insights & analytics | ❌ No (for your own account) |
| `instagram_manage_comments` | Read/moderate comments | ❌ No (for your own account) |
| `instagram_manage_messages` | Direct messages | ✅ Yes (for production) |
| `instagram_content_publish` | Publish posts via API | ✅ Yes (for production) |
| `pages_read_engagement` | Page & Instagram data | ❌ No |

**For Development**: You can use all permissions on your own account and test accounts without App Review!

**For Production**: To access other users' data, you need App Review approval.

## 🚀 Advanced Features

### Get Comprehensive Influencer Data

Example API call to get EVERYTHING:
```bash
curl -X GET "https://graph.facebook.com/v19.0/INSTAGRAM_USER_ID?\
fields=id,username,name,biography,profile_picture_url,followers_count,follows_count,media_count,website,\
media.limit(50){id,caption,media_type,media_url,permalink,timestamp,like_count,comments_count,insights.metric(engagement,impressions,reach,saved)},\
insights.metric(impressions,reach,profile_views,website_clicks).period(day).since(7_DAYS_AGO)&\
access_token=YOUR_TOKEN"
```

This returns:
- ✅ Full profile data
- ✅ Last 50 posts with engagement metrics
- ✅ 7-day insights for the profile

### Calculate Engagement Rate

```javascript
// Average engagement rate across recent posts
const avgEngagementRate = (totalLikes + totalComments + totalSaves) / (followers * postsCount) * 100;

// Per-post engagement rate
const postEngagementRate = (likes + comments + saves) / followers * 100;
```

### Get Audience Demographics

```bash
curl -X GET "https://graph.facebook.com/v19.0/INSTAGRAM_USER_ID/insights?\
metric=audience_gender_age,audience_city,audience_country&\
period=lifetime&\
access_token=YOUR_TOKEN"
```

## 🔄 Token Refresh Strategy

### Long-Lived Tokens Expire After 60 Days
Set up automatic refresh:

```javascript
// Refresh token before it expires
async function refreshAccessToken() {
  const response = await fetch(
    `https://graph.facebook.com/v19.0/oauth/access_token?` +
    `grant_type=fb_exchange_token&` +
    `client_id=${process.env.FACEBOOK_APP_ID}&` +
    `client_secret=${process.env.FACEBOOK_APP_SECRET}&` +
    `fb_exchange_token=${currentToken}`
  );
  const data = await response.json();
  return data.access_token;
}
```

**Pro Tip**: Set up a cron job to refresh tokens every 30 days automatically!

## 📈 Rate Limits

### Standard Rate Limits
- **200 calls per hour** per user
- **4800 calls per day** per app
- Resets on a rolling window

### Best Practices
1. **Cache data** aggressively (profile data changes slowly)
2. **Batch requests** using field expansion
3. **Use webhooks** for real-time updates instead of polling
4. **Implement exponential backoff** for rate limit errors

## 🐛 Troubleshooting

### "Invalid OAuth access token"
**Causes**:
- Token expired (60-day limit)
- Token revoked by user
- App doesn't have required permissions

**Solutions**:
- Refresh the token
- Re-authenticate the user
- Check permissions in Graph API Explorer

### "User not found" or "Unsupported get request"
**Causes**:
- Account is not a Business/Creator account
- Account is private
- Username is incorrect
- Using wrong endpoint

**Solutions**:
- Verify account is Business/Creator (not Personal)
- Check username is correct (without @)
- Use Business Discovery endpoint for other accounts

### "Rate limit exceeded" (#4)
**Causes**:
- Made 200+ calls in the last hour
- App-level rate limit hit

**Solutions**:
- Implement caching
- Wait for rate limit reset
- Use batch requests to reduce call count

### "Permissions error" (#200)
**Causes**:
- Missing required permission
- App not approved for permission
- User didn't grant permission

**Solutions**:
- Check permissions in Graph API Explorer
- Submit for App Review if needed
- Re-authenticate with correct permissions

### Business Discovery Returns Empty
**Causes**:
- Target account is Personal (not Business/Creator)
- Account is private
- Account doesn't exist

**Solutions**:
- Only search Business/Creator accounts
- Verify account is public
- Double-check username spelling

## 🎯 Production Checklist

Before going live:

- [ ] Submit App for Review (if accessing other users' data)
- [ ] Add Privacy Policy URL
- [ ] Add Terms of Service URL
- [ ] Set up token refresh automation
- [ ] Implement rate limit handling
- [ ] Add error logging and monitoring
- [ ] Cache frequently accessed data
- [ ] Set up webhook subscriptions for real-time updates
- [ ] Test with multiple account types
- [ ] Implement data retention policies

## 📚 Additional Resources

- **Official Docs**: https://developers.facebook.com/docs/instagram-api
- **Graph API Explorer**: https://developers.facebook.com/tools/explorer
- **Insights Metrics**: https://developers.facebook.com/docs/instagram-api/reference/ig-user/insights
- **Business Discovery**: https://developers.facebook.com/docs/instagram-api/guides/business-discovery
- **Webhooks**: https://developers.facebook.com/docs/instagram-api/guides/webhooks

---
**Estimated Time**: 15-20 minutes (basic) | 1-2 hours (full setup with insights)
**Cost**: 💯 **100% FREE**
**Difficulty**: ⭐⭐ Medium (basic) | ⭐⭐⭐ Advanced (with insights)
**Note**: Requires Instagram Business/Creator account. App Review needed for production use.
