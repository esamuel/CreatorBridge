# YouTube Data API v3 Setup Guide

## Why YouTube First?
- ✅ **Completely FREE** (10,000 quota units/day)
- ✅ **5 minutes setup**
- ✅ **No approval needed**
- ✅ **Just an API key**

## Step-by-Step Setup

### 1. Go to Google Cloud Console
Visit: https://console.cloud.google.com

### 2. Create or Select a Project
- Click the project dropdown at the top
- Click "New Project"
- Name it "CreatorBridge" or similar
- Click "Create"

### 3. Enable YouTube Data API v3
- In the search bar, type "YouTube Data API v3"
- Click on "YouTube Data API v3"
- Click the blue "Enable" button

### 4. Create API Key
- Go to "Credentials" in the left sidebar
- Click "+ CREATE CREDENTIALS" at the top
- Select "API key"
- Copy the API key that appears

### 5. (Optional) Restrict the API Key
For security, you can restrict the key:
- Click "Edit API key" (pencil icon)
- Under "API restrictions", select "Restrict key"
- Check only "YouTube Data API v3"
- Under "Application restrictions", select "HTTP referrers"
- Add: `localhost:3000/*` and your production domain
- Click "Save"

### 6. Add to .env.local
```bash
YOUTUBE_API_KEY=AIzaSy...your_key_here
```

### 7. Test It!
1. Restart your dev server: `npm run dev`
2. Go to http://localhost:3000/app/search
3. Select "YouTube" from the platform dropdown
4. Search for: `@youtube` or `@mrbeast`
5. You should see results!

## Quota Limits
- **Free tier**: 10,000 units/day
- **Search cost**: 100 units per search
- **Channel lookup**: 1 unit per lookup
- **That means**: ~100 searches per day for free

## Troubleshooting

### "API key not valid" error
- Make sure you enabled YouTube Data API v3
- Check the API key is copied correctly
- Wait a few minutes for the key to activate

### "Quota exceeded" error
- You've used your 10,000 daily quota
- Resets at midnight Pacific Time
- Consider requesting quota increase (free)

## What Data You Get
- Subscriber count
- Video count
- Total view count
- Channel description
- Profile picture
- Verification status
- Engagement rate (calculated)

---
**Estimated Time**: 5 minutes
**Cost**: FREE
**Difficulty**: ⭐ Easy
