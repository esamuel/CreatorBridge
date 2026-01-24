# Testing the AI Product Creator

## Quick Start

### 1. Search for a REAL Instagram Creator
Go to: `http://localhost:3000/app/search`

Search for real Instagram creators like:
- `@garyvee` (Gary Vaynerchuk - Business/Marketing)
- `@kayla_itsines` (Fitness)
- `@minimalistbaker` (Food/Recipes)
- `@chiaraferragni` (Fashion)

### 2. Save to a List
Click "Save to List" and create a new list or add to an existing one.

### 3. Generate Product Ideas
1. Go to your list: `http://localhost:3000/app/lists`
2. Click "Generate Product" next to the real influencer
3. Watch the AI analyze their content and generate product ideas!

## Important Notes

⚠️ **Mock Data Limitation**: The seeded influencers (like `maxdavis0`) are fake and won't work with the Instagram API. You must search for and add REAL Instagram accounts.

✅ **What Works**:
- Searching real Instagram accounts via the search page
- Generating AI product ideas for real influencers
- Viewing AI-generated revenue projections and audience analysis

## Testing with Mock Data

If you want to test the AI generation without using real Instagram data, you can:

1. **Use the API directly** with an existing influencer ID from your database:

```bash
# Get a real influencer ID (one that was fetched from Instagram)
npx tsx scripts/get-influencer-id.ts

# Generate products for that influencer
curl -X POST http://localhost:3000/api/marketing-engine/products/generate \
  -H "Content-Type: application/json" \
  -d '{"influencerId": "YOUR_INFLUENCER_ID_HERE", "numberOfIdeas": 3}'
```

2. **Or navigate directly** to the product generator page in your browser after setting a creator in the context (via the list page).

## Current Status

✅ AI Product Generation is working
✅ Gemini 2.5 Flash model is integrated
✅ Database schema is set up
✅ Authentication is temporarily disabled for testing

🔧 TODO: Re-enable authentication once user login is implemented
