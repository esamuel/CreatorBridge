# X (Twitter) API Setup Guide

## ⚠️ Important: Paid API Required

X (Twitter) API now requires a **paid subscription** for most endpoints:
- **Free tier**: Very limited, doesn't include user lookup
- **Basic tier**: $100/month - Includes user lookup
- **Pro tier**: $5,000/month - Higher limits

## Prerequisites
- X (Twitter) account
- Credit card for API subscription
- Budget for API costs ($100/month minimum)

## Step-by-Step Setup

### 1. Apply for API Access
Visit: https://developer.twitter.com/en/portal/petition/essential/basic-info

1. Click "Sign up for Free Account" or "Apply"
2. Log in with your X account
3. Fill out the application form:
   - How will you use the API?
   - Will you make X content available to a government entity?
   - etc.

### 2. Choose Your Access Level

#### Free (Essential)
- ❌ **Does NOT include user lookup**
- Limited to tweet posting and reading
- Not suitable for our use case

#### Basic ($100/month) ⭐ Recommended
- ✅ **Includes user lookup by username**
- 10,000 tweets read/month
- 1,500 tweets post/month
- User lookup: 300 requests/month

#### Pro ($5,000/month)
- Higher limits
- More endpoints
- Better for high-volume usage

### 3. Subscribe to Basic Tier

1. Go to your developer portal
2. Navigate to "Products" → "Basic"
3. Click "Subscribe"
4. Enter payment information
5. Confirm subscription ($100/month)

### 4. Create an App

1. In the developer portal, go to "Projects & Apps"
2. Click "Create App" (or create a project first)
3. Fill in app details:
   - App name: "CreatorBridge"
   - Description: "Influencer discovery platform"
4. Click "Create"

### 5. Generate Bearer Token

1. Go to your app settings
2. Navigate to "Keys and tokens"
3. Under "Bearer Token", click "Generate"
4. **Copy the token immediately** (you won't see it again!)
5. Store it securely

### 6. Add to .env.local

```bash
X_BEARER_TOKEN=your_bearer_token_here
```

### 7. Test It!

1. Restart your dev server: `npm run dev`
2. Go to http://localhost:3000/app/search
3. Select "X (Twitter)" from the platform dropdown
4. Search for: `@twitter` or `@elonmusk`
5. You should see results!

## API Endpoints Used

Our implementation uses:
- **User Lookup**: `GET /2/users/by/username/:username`
- Returns: followers, tweets, bio, verification, etc.

## Rate Limits (Basic Tier)

- **User lookup**: 300 requests per 15-minute window
- **Monthly cap**: Based on your tier
- Monitor usage in developer portal

## Troubleshooting

### "Forbidden" or "403" error
- You don't have the right access level
- Need to upgrade to Basic ($100/month)
- Bearer token is invalid

### "Rate limit exceeded"
- You've hit the 300 requests/15-min limit
- Wait for the window to reset
- Consider caching results

### "User not found"
- Username doesn't exist
- Account may be suspended
- Username format incorrect (don't include @)

## What Data You Get
- Follower count
- Following count
- Tweet count
- Profile picture
- Bio/description
- Website URL
- Verification status
- Account creation date

## Cost Analysis

### Monthly Costs
- **Basic tier**: $100/month
- **300 user lookups** per 15 minutes
- **~28,800 lookups** per day (if used continuously)

### Is it worth it?
- ✅ Yes, if you need X influencer data
- ❌ No, if you're just testing
- 💡 Consider starting with YouTube/Instagram (free)

## Alternative: Start Without X

You can use CreatorBridge without X:
1. Just don't add the `X_BEARER_TOKEN` to `.env.local`
2. X platform will show in UI but won't work
3. Use Instagram, YouTube, and TikTok instead
4. Add X later when budget allows

## Reducing Costs

### Tips to minimize API usage:
1. **Cache results**: Store user data in your database
2. **Rate limiting**: Limit searches per user
3. **Batch requests**: Search multiple users at once (if API supports)
4. **Monitor usage**: Check developer portal regularly

## Important Notes

### API Terms of Service
- Must comply with X's Developer Agreement
- Display X content properly
- Respect user privacy
- Don't store excessive data

### Billing
- Charged monthly
- Auto-renewal
- Can cancel anytime
- Prorated refunds not available

---
**Estimated Time**: 15 minutes
**Cost**: $100/month (Basic tier required)
**Difficulty**: ⭐⭐ Medium
**Recommendation**: Start with free platforms (YouTube, Instagram) first
