# Instagram Graph API - Complete Reference

Quick reference for all available Instagram Graph API endpoints, fields, and metrics.

## 🔗 Base URLs

```
Graph API Base: https://graph.facebook.com/v19.0
Current Version: v19.0 (update as needed)
```

## 📊 Profile Fields (Business Discovery)

### Available Fields

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Instagram User ID |
| `username` | string | Instagram username (without @) |
| `name` | string | Display name |
| `biography` | string | Bio text |
| `profile_picture_url` | string | Profile picture URL |
| `followers_count` | number | Total followers |
| `follows_count` | number | Total following |
| `media_count` | number | Total posts |
| `website` | string | Website URL from bio |

### Example Query
```
/{ig-user-id}?fields=business_discovery.username(TARGET_USERNAME){
  id,username,name,biography,profile_picture_url,
  followers_count,follows_count,media_count,website
}
```

## 📸 Media Fields

### Available Fields

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Media ID |
| `caption` | string | Post caption |
| `media_type` | enum | IMAGE, VIDEO, CAROUSEL_ALBUM |
| `media_url` | string | Media URL (images/videos) |
| `permalink` | string | Instagram post URL |
| `thumbnail_url` | string | Video thumbnail (videos only) |
| `timestamp` | datetime | Publication date/time |
| `username` | string | Owner username |
| `like_count` | number | Total likes |
| `comments_count` | number | Total comments |
| `is_comment_enabled` | boolean | Comments enabled? |
| `children` | array | Carousel items (carousels only) |

### Example Query
```
/{ig-user-id}/media?fields=
  id,caption,media_type,media_url,permalink,timestamp,
  like_count,comments_count,is_comment_enabled
```

## 📈 Insights Metrics

### Profile Insights (Your Account Only)

#### Available Metrics

| Metric | Period | Description |
|--------|--------|-------------|
| `impressions` | day, week, days_28 | Total times profile/posts viewed |
| `reach` | day, week, days_28 | Unique accounts reached |
| `profile_views` | day | Profile views |
| `website_clicks` | day | Website link clicks |
| `email_contacts` | day | Email button clicks |
| `phone_call_clicks` | day | Call button clicks |
| `text_message_clicks` | day | Text button clicks |
| `get_directions_clicks` | day | Directions button clicks |
| `follower_count` | day | Total followers (daily snapshot) |

#### Example Query
```
/{ig-user-id}/insights?
  metric=impressions,reach,profile_views,website_clicks&
  period=day
```

### Media Insights (Your Posts Only)

#### Available Metrics

| Metric | Media Type | Description |
|--------|------------|-------------|
| `engagement` | All | Likes + Comments + Saves |
| `impressions` | All | Total views |
| `reach` | All | Unique accounts reached |
| `saved` | All | Times saved |
| `video_views` | Video | Video plays ≥3 seconds |
| `shares` | All | Times shared |
| `total_interactions` | All | All interactions |
| `carousel_album_engagement` | Carousel | Carousel swipes |
| `carousel_album_impressions` | Carousel | Carousel views |
| `carousel_album_reach` | Carousel | Unique carousel viewers |
| `carousel_album_saved` | Carousel | Carousel saves |
| `carousel_album_video_views` | Carousel | Video views in carousel |

#### Example Query
```
/{media-id}/insights?
  metric=engagement,impressions,reach,saved,video_views
```

### Audience Insights (Your Account Only)

#### Available Metrics

| Metric | Period | Description |
|--------|--------|-------------|
| `audience_city` | lifetime | Top cities (name: count) |
| `audience_country` | lifetime | Top countries (code: count) |
| `audience_gender_age` | lifetime | Gender/age breakdown |
| `audience_locale` | lifetime | Top locales (code: count) |
| `online_followers` | lifetime | When followers are online |

#### Example Query
```
/{ig-user-id}/insights?
  metric=audience_gender_age,audience_city,audience_country&
  period=lifetime
```

### Story Insights (Your Stories Only)

#### Available Metrics

| Metric | Description |
|--------|-------------|
| `exits` | Times users exited story |
| `impressions` | Total views |
| `reach` | Unique viewers |
| `replies` | Reply count |
| `taps_forward` | Taps to next story |
| `taps_back` | Taps to previous story |

## 🏷️ Hashtag Endpoints

### Search Hashtags
```
GET /ig_hashtag_search?
  user_id={ig-user-id}&
  q={hashtag}
```

### Get Hashtag Info
```
GET /{ig-hashtag-id}?
  fields=id,name
```

### Get Top Media for Hashtag
```
GET /{ig-hashtag-id}/top_media?
  user_id={ig-user-id}&
  fields=id,caption,media_type,like_count,comments_count
```

### Get Recent Media for Hashtag
```
GET /{ig-hashtag-id}/recent_media?
  user_id={ig-user-id}&
  fields=id,caption,media_type,like_count,comments_count
```

## 💬 Comments Endpoints

### Get Comments on Media
```
GET /{media-id}/comments?
  fields=id,text,username,timestamp,like_count
```

### Get Replies to Comment
```
GET /{comment-id}/replies?
  fields=id,text,username,timestamp
```

### Post Comment (Requires Permission)
```
POST /{media-id}/comments?
  message={comment_text}
```

### Hide/Unhide Comment
```
POST /{comment-id}?
  hide={true|false}
```

## 🔐 Required Permissions

| Permission | What It Unlocks | App Review? |
|------------|----------------|-------------|
| `instagram_basic` | Profile, media list | No (dev mode) |
| `instagram_manage_insights` | Insights & analytics | No (own account) |
| `instagram_manage_comments` | Comment management | No (own account) |
| `instagram_manage_messages` | Direct messages | Yes (production) |
| `instagram_content_publish` | Post creation | Yes (production) |
| `pages_read_engagement` | Page & IG data | No |
| `pages_show_list` | List pages | No |
| `pages_read_user_content` | Page content | No |

## 📊 Rate Limits

### Standard Limits
- **200 calls per hour** per user
- **4800 calls per day** per app
- Resets on rolling window

### Optimization Tips
1. Use field expansion to reduce calls
2. Batch requests when possible
3. Cache data aggressively
4. Use webhooks for real-time updates

## 🔄 Token Types

### Short-Lived User Access Token
- **Lifetime**: 1 hour
- **Use**: Initial authentication
- **Get**: Via OAuth flow or Graph API Explorer

### Long-Lived User Access Token
- **Lifetime**: 60 days
- **Use**: Extended access
- **Get**: Exchange short-lived token

### Long-Lived Page Access Token
- **Lifetime**: Never expires (while user token valid)
- **Use**: Instagram API access
- **Get**: From Page with long-lived user token

## 🚨 Common Error Codes

| Code | Error | Meaning | Solution |
|------|-------|---------|----------|
| 4 | Rate Limit | Too many requests | Wait or implement backoff |
| 100 | Invalid Parameter | Bad request | Check parameters |
| 190 | Access Token | Token invalid/expired | Refresh token |
| 200 | Permission | Missing permission | Re-authenticate |
| 803 | Duplicate Post | Already posted | Check for duplicates |

## 📱 Webhook Events

Subscribe to real-time updates:

### Available Fields
- `comments` - New comments
- `mentions` - @mentions
- `story_insights` - Story metrics
- `live_comments` - Live video comments

### Setup
```
POST /{app-id}/subscriptions?
  object=instagram&
  callback_url={your-webhook-url}&
  fields=comments,mentions&
  verify_token={your-verify-token}
```

## 🎯 Best Practices

### 1. Field Expansion
```
# ❌ Bad - Multiple requests
GET /{user-id}
GET /{user-id}/media

# ✅ Good - Single request
GET /{user-id}?fields=id,username,media{id,caption}
```

### 2. Pagination
```
# Use cursor-based pagination
GET /{user-id}/media?limit=25&after={cursor}
```

### 3. Error Handling
```typescript
try {
  const response = await fetch(url);
  if (!response.ok) {
    const error = await response.json();
    // Handle specific error codes
  }
} catch (error) {
  // Handle network errors
}
```

### 4. Token Refresh
```typescript
// Refresh before expiration
if (tokenExpiresIn < 7 days) {
  await refreshAccessToken();
}
```

## 📚 Useful Queries

### Get Everything for a Profile
```
/{ig-user-id}?fields=business_discovery.username({username}){
  id,username,name,biography,profile_picture_url,
  followers_count,follows_count,media_count,website,
  media.limit(25){
    id,caption,media_type,media_url,permalink,
    timestamp,like_count,comments_count
  }
}
```

### Get Your Recent Posts with Insights
```
/{ig-user-id}/media?fields=
  id,caption,media_type,permalink,timestamp,
  like_count,comments_count,
  insights.metric(engagement,impressions,reach,saved)
```

### Get Audience Demographics
```
/{ig-user-id}/insights?
  metric=audience_gender_age,audience_city,audience_country&
  period=lifetime
```

### Search Multiple Hashtags
```
# Batch request
POST /?batch=[
  {"method":"GET","relative_url":"ig_hashtag_search?user_id={id}&q=travel"},
  {"method":"GET","relative_url":"ig_hashtag_search?user_id={id}&q=food"}
]
```

## 🔗 Official Resources

- **API Docs**: https://developers.facebook.com/docs/instagram-api
- **Graph Explorer**: https://developers.facebook.com/tools/explorer
- **Changelog**: https://developers.facebook.com/docs/graph-api/changelog
- **Support**: https://developers.facebook.com/support

## 💡 Pro Tips

1. **Use Page Tokens**: They don't expire (as long as user token is valid)
2. **Cache Aggressively**: Profile data changes slowly
3. **Batch Requests**: Reduce API calls by 50%+
4. **Monitor Rate Limits**: Track usage to avoid hitting limits
5. **Test in Explorer**: Validate queries before coding
6. **Subscribe to Webhooks**: Get real-time updates instead of polling
7. **Request Only What You Need**: Smaller responses = faster performance
8. **Handle Errors Gracefully**: Implement retry logic for transient errors

---

**Last Updated**: January 2026  
**API Version**: v19.0  
**Status**: ✅ Active
