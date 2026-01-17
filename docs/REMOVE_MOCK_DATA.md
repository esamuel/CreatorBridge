# Removing Mock Data from Database

## Problem
The database was seeded with 300,000 mock Instagram profiles for testing. When you search, you're seeing this mock data instead of real Instagram data fetched from the Instagram Graph API.

## How to Identify Mock vs Real Data
- **Mock data**: has `data_source = 'seed'`
- **Real Instagram data**: has `data_source = 'instagram_graph'` or other real provider values

## Solution Options

### Option 1: Delete ALL Mock Data (Clean Slate)
This will remove all seed data and leave only real Instagram profiles fetched via the API.

**SQL Command:**
```sql
DELETE FROM influencers WHERE data_source = 'seed';
```

**To run this:**
1. Go to your Supabase Dashboard: https://hndclpqqluonooqgpieq.supabase.co
2. Navigate to SQL Editor
3. Paste the above command
4. Click "Run"

This will delete all 300K mock profiles instantly.

---

### Option 2: Filter Mock Data in Search (Keep Both)
Modify the search API to exclude seed data by default.

**File:** `src/app/api/influencers/search/route.ts`

**Add this filter after line 50:**
```typescript
// Platform filter
if (params.platform) {
  query = query.eq("platform", params.platform);
}

// EXCLUDE SEED/MOCK DATA - only show real API data
query = query.neq("data_source", "seed");
```

This way:
- Mock data stays in database (for testing if needed)
- Search only shows REAL Instagram data
- You can still see mock data if you manually query without this filter

---

### Option 3: Add Toggle to UI (Best of Both Worlds)
Add a toggle in the search UI to let users choose:
- "Show Real Data Only" (default)
- "Include Demo/Seed Data"

---

## Recommended Approach

**For Production:** Use **Option 1** - Delete all mock data
**For Development/Testing:** Use **Option 2** - Filter out seed data but keep it in DB

## After Cleanup

When you search with `@username`:
1. System calls Instagram Graph API
2. Fetches REAL profile data
3. Saves it to database with `data_source = 'instagram_graph'`
4. Shows you the real data

The Instagram Graph API credentials in your `.env.local` are already configured and working!
