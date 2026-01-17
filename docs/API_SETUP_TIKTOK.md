# TikTok API Setup Guide

## Overview
TikTok API access requires approval and is more complex than other platforms.

## Prerequisites
- TikTok account
- Business verification (may be required)
- App approval from TikTok

## Step-by-Step Setup

### 1. Register as a TikTok Developer
Visit: https://developers.tiktok.com

1. Click "Register" or "Login"
2. Sign in with your TikTok account
3. Complete the developer registration form
4. Verify your email

### 2. Create an App

1. Go to "Manage Apps" in the developer portal
2. Click "Create App" or "Connect an App"
3. Fill in app details:
   - App name: "CreatorBridge"
   - Description: "Influencer discovery and management platform"
   - Category: "Marketing & Analytics"
4. Submit the application

### 3. Request API Access

TikTok has different API tiers:

#### Option A: TikTok for Developers (Recommended)
- Free tier available
- Requires app review
- Access to User Info API
- Apply at: https://developers.tiktok.com/

#### Option B: TikTok Research API
- For academic/research purposes
- More comprehensive data
- Stricter approval process
- Apply at: https://developers.tiktok.com/products/research-api/

### 4. Wait for Approval
- Review process can take 1-7 days
- TikTok will email you when approved
- You may need to provide additional information

### 5. Generate Access Token

Once approved:

1. Go to your app dashboard
2. Navigate to "Credentials" or "Keys & Tokens"
3. Generate an access token
4. Copy the token

### 6. Add to .env.local

```bash
TIKTOK_ACCESS_TOKEN=your_access_token_here
```

### 7. Test It!

1. Restart your dev server: `npm run dev`
2. Go to http://localhost:3000/app/search
3. Select "TikTok" from the platform dropdown
4. Search for: `@tiktok` or `@charlidamelio`
5. You should see results!

## API Endpoints Used

Our implementation uses:
- **User Info API**: `POST /v2/user/info/`
- Returns: followers, videos, likes, bio, avatar

## Rate Limits

Varies by access tier:
- **Free tier**: Limited requests per day
- **Paid tiers**: Higher limits
- Check your developer dashboard for specific limits

## Troubleshooting

### "Access token invalid"
- Token expired or revoked
- App not approved yet
- Regenerate token in dashboard

### "App not approved"
- Still waiting for TikTok review
- Check email for approval status
- May need to provide more app details

### "User not found"
- Username incorrect
- Account may be private
- API may not have access to that user

## What Data You Get
- Follower count
- Following count
- Video count
- Total likes
- Profile picture
- Bio/description
- Verification status
- Engagement rate (calculated)

## Alternative: Mock Data for Testing

While waiting for approval, you can use mock data:

```typescript
// In src/lib/providers/tiktok.ts
// Temporarily return mock data for testing
if (process.env.NODE_ENV === 'development') {
  return {
    influencers: [{
      external_id: 'mock_id',
      platform: 'tiktok',
      username: username,
      full_name: 'Test User',
      followers: 1000000,
      // ... other mock data
    }]
  };
}
```

## Important Notes

### Approval Requirements
- Clear use case description
- Privacy policy URL
- Terms of service URL
- May require business verification

### Data Access Limitations
- Can only access public profiles
- Some data may require user consent
- Rate limits apply

### Compliance
- Must comply with TikTok's API Terms of Service
- Respect user privacy
- Don't scrape or store excessive data

---
**Estimated Time**: 30 minutes + approval wait time (1-7 days)
**Cost**: FREE (free tier available)
**Difficulty**: ⭐⭐⭐ Hard
**Note**: Requires app approval from TikTok
