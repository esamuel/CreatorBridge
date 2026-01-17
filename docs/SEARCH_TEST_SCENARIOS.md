# Search Functionality Test Scenarios

## Test Setup
1. Open the app at http://localhost:3000
2. Navigate to the Search page
3. Ensure you're logged in

## Test Scenarios

### Scenario 1: Search by Username WITH @
**Steps:**
1. In the search box, type `@mkbhd` (or any valid username)
2. Click Search
3. Optionally select a niche filter (e.g., "Technology")
4. Click Search again

**Expected:**
- Remote API is called to fetch the user from the platform
- Results show the user's profile
- If niche is selected, results are filtered by that niche
- Works on Instagram, TikTok, and YouTube

**What was broken before:** Niche filter was ignored when using @username

### Scenario 2: Search by Username WITHOUT @
**Steps:**
1. In the search box, type `mkbhd` (without @)
2. Click Search
3. Optionally select a niche filter (e.g., "Technology")

**Expected:**
- Searches local database
- Shows all results matching the username/name/bio
- Niche filter works simultaneously

**What was broken before:** Sometimes required @ to work properly

### Scenario 3: Search by Niche Only
**Steps:**
1. Leave search box empty
2. Click on a niche category button (e.g., "Fashion")
3. OR use the sidebar niche filter

**Expected:**
- Shows all influencers in that niche
- Results are filtered by the selected niche

**What was broken before:** This worked, but couldn't combine with username

### Scenario 4: Search by Niche AND Username (The Main Fix!)
**Steps:**
1. In the search box, type `@username`
2. Select a niche filter (e.g., "Fashion")
3. Click Search

**Expected:**
- Remote API is called with BOTH username and niche filter
- Local DB is searched with BOTH filters
- Results show users matching BOTH criteria

**What was broken before:** This was the MAIN issue - niches were completely ignored when searching by @username

### Scenario 5: Search by Name (not username)
**Steps:**
1. Type a full name like "Marques Brownlee"
2. Click Search

**Expected:**
- Searches across username, full_name, and bio fields
- Shows results matching the name

**What was broken before:** Only worked if not using @

### Scenario 6: Search with Additional Filters
**Steps:**
1. Type `@username`
2. Add filters:
   - Niche: Fashion
   - Followers: 10K - 100K
   - Engagement rate: 3%+
   - Location: US
3. Click Search

**Expected:**
- Remote API receives username, niche, and follower filters
- Local DB applies ALL filters
- Results match ALL criteria

**What was broken before:** Remote API didn't receive niche/follower filters

### Scenario 7: Platform Switching
**Steps:**
1. Search for `@username` on Instagram
2. Switch platform to TikTok
3. Search for `@username` on TikTok

**Expected:**
- Each platform uses its own data source
- Remote API is called for the correct platform
- Results are platform-specific

### Scenario 8: Hashtag Search
**Steps:**
1. Type `#fashion` in search box
2. Click Search

**Expected:**
- Searches hashtags field in database
- Shows influencers who use that hashtag

## Edge Cases to Test

### Edge Case 1: Empty @ symbol
**Input:** `@` (just the @ symbol)
**Expected:** Should handle gracefully (empty query after normalization)

### Edge Case 2: Multiple @ symbols
**Input:** `@@username`
**Expected:** Removes only the first @, searches `@username`

### Edge Case 3: @ in middle of query
**Input:** `user@name`
**Expected:** Treated as regular text search (no @ removal)

### Edge Case 4: Special characters
**Input:** `@user_name123`
**Expected:** Works normally, searches for username with underscores and numbers

### Edge Case 5: Spaces in username
**Input:** `@user name`
**Expected:** Searches for "user name" (after @ removal)

## Regression Tests

1. **Verify existing functionality still works:**
   - Sorting options (followers, engagement, recently active)
   - Filter toggles (Ready to Reach Out, Brand Collaborators, Business Accounts)
   - Advanced filters (gender, language, last posted)
   - Pagination
   - Bulk save to lists

2. **Performance:**
   - Search should not be slower
   - Remote API calls should complete in reasonable time
   - No duplicate API calls

## Browser Console Checks
- No JavaScript errors
- No React warnings
- Network requests show correct parameters

## Success Criteria
✅ All 8 main scenarios work correctly
✅ Edge cases are handled gracefully
✅ No regressions in existing functionality
✅ No console errors
✅ Performance is acceptable
