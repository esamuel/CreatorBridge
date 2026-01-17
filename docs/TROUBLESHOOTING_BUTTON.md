# 🔧 Troubleshooting: "Create Campaign" Button Not Working

## Problem
The "Create Campaign" button in the modal doesn't respond when clicked.

## Most Likely Cause
**The database schema hasn't been applied yet.** The `outreach_campaigns` table doesn't exist in your Supabase database.

---

## ✅ Solution: Apply Database Schema

### Step 1: Open Supabase Dashboard
1. Go to [supabase.com](https://supabase.com)
2. Sign in and open your CreatorBridge project

### Step 2: Open SQL Editor
1. Click **SQL Editor** in the left sidebar
2. Click **New Query**

### Step 3: Run the Schema
1. Open the file: `supabase/outreach-schema.sql`
2. Copy **ALL** the contents (it's a long file, ~900 lines)
3. Paste into the Supabase SQL Editor
4. Click **Run** (or press Cmd/Ctrl + Enter)
5. Wait for "Success. No rows returned" message

### Step 4: Verify Tables Were Created
1. Go to **Table Editor** in Supabase
2. You should now see these NEW tables:
   - `email_templates`
   - `outreach_campaigns` ← This is the one we need!
   - `outreach_emails`
   - `follow_up_rules`
   - `influencer_relationships`
   - `influencer_activities`
   - `custom_field_categories`
   - `calendar_events`
   - `content_briefs`

### Step 5: Test Again
1. Refresh your browser
2. Go to `/app/outreach`
3. Click "New Campaign"
4. Type a name
5. Click "Create Campaign"
6. **It should work now!** ✅

---

## 🐛 Debugging: Check Browser Console

I've added console logging to help debug. To see what's happening:

1. Open your browser's Developer Tools (F12 or Cmd+Option+I)
2. Go to the **Console** tab
3. Click "Create Campaign" button
4. You should see logs like:
   ```
   Create campaign clicked! { newCampaignName: "Test Jen 2026" }
   Sending request to create campaign...
   Response status: 400 (or 500)
   Response data: { error: "..." }
   ```

### Common Error Messages:

**"No workspace found"**
- **Cause**: No workspace exists in your database
- **Fix**: Run the workspace setup or create one manually

**"relation 'outreach_campaigns' does not exist"**
- **Cause**: Database schema not applied
- **Fix**: Follow steps above to run `outreach-schema.sql`

**"permission denied for table outreach_campaigns"**
- **Cause**: RLS policies not created
- **Fix**: Make sure you ran the COMPLETE `outreach-schema.sql` file

---

## 🎯 What I Changed

To help you debug, I updated the outreach page with:

1. **Error Display** - Shows error messages in red box
2. **Loading State** - Button shows spinner and "Creating..." while processing
3. **Console Logging** - Logs every step to browser console
4. **Disabled State** - Button is disabled while creating
5. **Better Validation** - Shows error if name is empty

Now when you click the button, you'll see exactly what's happening!

---

## 📝 Quick Checklist

- [ ] Applied `supabase/outreach-schema.sql` in Supabase SQL Editor
- [ ] Verified tables exist in Table Editor
- [ ] Refreshed browser
- [ ] Checked browser console for errors
- [ ] Tried creating campaign again

---

## 💡 Still Not Working?

If you've done all the above and it still doesn't work:

1. **Check the browser console** - What error message do you see?
2. **Check Supabase logs** - Go to Logs in Supabase dashboard
3. **Verify workspace exists** - Check if you have any rows in the `workspaces` table

Share the error message from the console and I can help further!

---

## 📚 Related Docs

- **Setup Guide**: `docs/OUTREACH_SETUP.md`
- **Full Documentation**: `docs/OUTREACH_IMPLEMENTATION.md`
- **What's New**: `docs/WHATS_NEW.md`
