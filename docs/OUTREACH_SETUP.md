# Quick Setup Guide - Outreach & Relationship Management

## 🚀 Getting Started

Follow these steps to enable the new outreach and relationship management features:

### Step 1: Apply Database Schema

1. Open your **Supabase Dashboard** at [supabase.com](https://supabase.com)
2. Navigate to your CreatorBridge project
3. Click on **SQL Editor** in the left sidebar
4. Click **New Query**
5. Copy the entire contents of `supabase/outreach-schema.sql`
6. Paste into the SQL Editor
7. Click **Run** (or press Cmd/Ctrl + Enter)
8. Wait for the success message

**Expected Result:**
```
Success. No rows returned
```

This creates 9 new tables with proper indexes and RLS policies.

### Step 2: Verify Tables Were Created

1. In Supabase, go to **Table Editor**
2. You should see these new tables:
   - `email_templates`
   - `outreach_campaigns`
   - `outreach_emails`
   - `follow_up_rules`
   - `influencer_relationships`
   - `influencer_activities`
   - `custom_field_categories`
   - `calendar_events`
   - `content_briefs`

### Step 3: Test the Features

1. Start your development server:
   ```bash
   npm run dev
   ```

2. Navigate to **Outreach** page (`/app/outreach`)
   - Click "New Campaign"
   - Create a test campaign
   - Verify it appears in the list

3. Go to **Lists** page
   - Open any list with influencers
   - Click on an influencer's name
   - You should see the **Influencer Dashboard**

4. On the Influencer Dashboard:
   - Click "Edit" on Contact Details
   - Add some contact information
   - Click "Save"
   - Verify it appears in the Activity Log

5. Add a note:
   - Click "Add Note"
   - Type a test note
   - Click "Save Note"
   - Verify it appears in both the Notes section and Activity Log

---

## 🎯 What's Working Now

### ✅ Fully Functional
- **Influencer Dashboard** - View complete influencer profile with relationship data
- **Contact Management** - Add/edit email, phone, WhatsApp, Instagram DM
- **Activity Logging** - Automatic and manual activity tracking
- **Notes System** - Add timestamped notes to influencers
- **Relationship Stages** - Track prospect → contacted → active → completed
- **Campaign Management** - Create and view outreach campaigns
- **List Integration** - Click influencer names to view their dashboard

### 🚧 Coming Soon (Requires Additional Setup)
- **Email Sending** - Requires email service provider integration (SendGrid, Mailgun, etc.)
- **Email Tracking** - Open/click tracking via webhooks
- **Follow-up Automation** - Scheduled follow-up emails
- **Calendar View** - Visual calendar for events and deadlines
- **Content Briefs** - Create and track content deliverables

---

## 📋 Optional: Seed Sample Data

Want to test with sample data? Run this SQL in Supabase SQL Editor:

```sql
-- Get your workspace ID
DO $$
DECLARE
  v_workspace_id uuid;
  v_influencer_id uuid;
BEGIN
  -- Get first workspace
  SELECT id INTO v_workspace_id FROM public.workspaces LIMIT 1;
  
  -- Get first influencer
  SELECT id INTO v_influencer_id FROM public.influencers LIMIT 1;
  
  -- Create sample email template
  INSERT INTO public.email_templates (workspace_id, name, subject, body, category, is_default)
  VALUES (
    v_workspace_id,
    'Initial Outreach',
    'Partnership Opportunity with {{brand_name}}',
    'Hi {{influencer_name}},\n\nWe love your content and would like to explore a partnership opportunity.\n\nBest regards,\n{{brand_name}}',
    'outreach',
    true
  );
  
  -- Create sample campaign
  INSERT INTO public.outreach_campaigns (workspace_id, name, description, status)
  VALUES (
    v_workspace_id,
    'Summer 2026 Launch',
    'Outreach for summer product launch',
    'active'
  );
  
  -- Create sample relationship
  INSERT INTO public.influencer_relationships (
    workspace_id,
    influencer_id,
    primary_email,
    stage,
    notes
  )
  VALUES (
    v_workspace_id,
    v_influencer_id,
    'influencer@example.com',
    'contacted',
    '[' || NOW() || '] Initial contact made via email'
  );
  
  -- Create sample activities
  INSERT INTO public.influencer_activities (
    workspace_id,
    influencer_id,
    activity_type,
    title,
    description
  )
  VALUES
    (v_workspace_id, v_influencer_id, 'email_sent', 'Initial outreach email sent', 'Sent partnership proposal'),
    (v_workspace_id, v_influencer_id, 'email_opened', 'Email opened', 'Influencer opened the email'),
    (v_workspace_id, v_influencer_id, 'note_added', 'Note added', 'Very responsive, good fit for brand');
  
  RAISE NOTICE 'Sample data created successfully!';
END $$;
```

---

## 🔧 Troubleshooting

### Issue: "No workspace found" error

**Solution:**
Make sure you have at least one workspace in your database. Run the workspace setup script:

```bash
npm run setup:workspace
```

Or check `scripts/setup-workspace.ts` for manual setup.

### Issue: Permission denied errors

**Solution:**
1. Verify RLS policies were created (check `outreach-schema.sql` was run completely)
2. Make sure you're logged in as a workspace member
3. Check Supabase logs for specific policy violations

### Issue: Influencer dashboard shows "Influencer not found"

**Solution:**
1. Verify the influencer ID in the URL is correct
2. Check that influencers exist in your database
3. Run the seed script to add sample influencers:
   ```bash
   npm run seed:demo
   ```

### Issue: TypeScript errors about missing types

**Solution:**
1. Restart your TypeScript server (in VS Code: Cmd+Shift+P → "TypeScript: Restart TS Server")
2. Verify `/src/lib/types/outreach.ts` exists
3. Check for import errors in your files

---

## 📖 Next Steps

1. **Read the full documentation**: `docs/OUTREACH_IMPLEMENTATION.md`
2. **Explore the influencer dashboard**: Click any influencer name in your lists
3. **Create a campaign**: Go to `/app/outreach` and create your first campaign
4. **Plan email integration**: Review email service provider options (SendGrid, Mailgun, Amazon SES)

---

## 🎉 You're All Set!

The outreach and relationship management system is now ready to use. Start by:

1. Adding contact details to your influencers
2. Logging notes about your interactions
3. Tracking relationship stages
4. Creating outreach campaigns

When you're ready to send actual emails, refer to the "Email Integration" section in the full documentation.

---

## 💬 Need Help?

- Check the full docs: `docs/OUTREACH_IMPLEMENTATION.md`
- Review the database schema: `supabase/outreach-schema.sql`
- Inspect the TypeScript types: `src/lib/types/outreach.ts`
- Look at example API routes: `src/app/api/influencers/[id]/relationship/route.ts`

Happy outreach! 🚀
