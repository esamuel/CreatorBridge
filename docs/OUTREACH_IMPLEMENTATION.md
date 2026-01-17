# Outreach & Relationship Management - Implementation Guide

## 📋 Overview

This document outlines the complete implementation of the Outreach and Relationship Management features for CreatorBridge. The system enables brands to:

1. **Manage outreach campaigns** - Create and track email campaigns to influencers
2. **Track relationships** - Store contact details, notes, and custom fields for each influencer
3. **Log activities** - Automatically and manually track all interactions
4. **View influencer dashboards** - Centralized view of all influencer data

---

## 🗄️ Database Schema

### New Tables Created

The following tables have been added to support outreach and relationship management:

#### 1. **email_templates**
Stores reusable email templates with variable support.

```sql
- id: UUID (primary key)
- workspace_id: UUID (foreign key)
- name: Text
- subject: Text
- body: Text (HTML or plain text with {{variables}})
- variables: JSONB array (e.g., ["influencer_name", "brand_name"])
- is_default: Boolean
- category: Text ('outreach', 'follow_up', 'content_request', 'payment')
```

#### 2. **outreach_campaigns**
Tracks email outreach campaigns.

```sql
- id: UUID (primary key)
- workspace_id: UUID (foreign key)
- name: Text
- description: Text (nullable)
- email_template_id: UUID (foreign key, nullable)
- total_sent, total_delivered, total_opened, total_replied, total_bounced: Integer
- status: Text ('draft', 'active', 'paused', 'completed')
```

#### 3. **outreach_emails**
Individual emails sent to influencers.

```sql
- id: UUID (primary key)
- workspace_id, campaign_id, influencer_id, list_id: UUID (foreign keys)
- to_email, subject, body: Text
- status: Text ('draft', 'scheduled', 'sent', 'delivered', 'opened', 'clicked', 'replied', 'bounced', 'failed')
- scheduled_at, sent_at, delivered_at, opened_at, clicked_at, replied_at, bounced_at: Timestamp
- is_follow_up: Boolean
- parent_email_id: UUID (for follow-up chains)
- follow_up_sequence_number: Integer
- provider_message_id: Text (from email service)
- open_count, click_count: Integer
```

#### 4. **follow_up_rules**
Automated follow-up sequences.

```sql
- id: UUID (primary key)
- workspace_id, campaign_id: UUID (foreign keys)
- name: Text
- sequence_number: Integer (1, 2, 3...)
- delay_days: Integer (days after previous email)
- email_template_id: UUID (foreign key)
- only_if_not_opened, only_if_not_replied, only_if_not_clicked: Boolean
- is_active: Boolean
```

#### 5. **influencer_relationships**
Extended profile data for workspace-specific influencer relationships.

```sql
- id: UUID (primary key)
- workspace_id, influencer_id: UUID (foreign keys)
- primary_email, secondary_email, phone, whatsapp, instagram_dm: Text
- other_contacts: JSONB (flexible for other platforms)
- custom_fields: JSONB (user-defined fields)
- coupon_codes: JSONB array
- stage: Text ('prospect', 'contacted', 'negotiating', 'active', 'completed', 'declined', 'paused')
- notes: Text
- performance_rating, communication_rating: Integer (1-5)
```

#### 6. **influencer_activities**
Activity log for all influencer interactions.

```sql
- id: UUID (primary key)
- workspace_id, influencer_id, campaign_id: UUID (foreign keys)
- activity_type: Text ('email_sent', 'email_opened', 'email_replied', 'call', 'meeting', 'content_approved', 'payment_sent', 'note_added', 'status_changed', 'added_to_list', 'removed_from_list')
- title, description: Text
- metadata: JSONB (flexible data)
- created_by: UUID (user who created the activity)
- created_at: Timestamp
```

#### 7. **custom_field_categories**
User-defined custom field categories.

```sql
- id: UUID (primary key)
- workspace_id: UUID (foreign key)
- name, description: Text
- fields: JSONB array (field definitions)
```

#### 8. **calendar_events**
Calendar events for follow-ups, deadlines, meetings.

```sql
- id: UUID (primary key)
- workspace_id, influencer_id, campaign_id, outreach_email_id: UUID (foreign keys)
- title, description: Text
- event_type: Text ('follow_up', 'content_deadline', 'call', 'meeting', 'payment_due', 'review', 'other')
- start_time, end_time: Timestamp
- all_day: Boolean
- reminder_enabled: Boolean
- reminder_minutes_before: Integer
- reminder_sent: Boolean
- status: Text ('scheduled', 'completed', 'cancelled', 'rescheduled')
- is_auto_created, auto_send_email: Boolean
```

#### 9. **content_briefs**
Content briefs sent to influencers.

```sql
- id: UUID (primary key)
- workspace_id, campaign_id, influencer_id: UUID (foreign keys)
- title, description: Text
- content_type: Text ('post', 'story', 'reel', 'video', 'blog', 'ugc')
- requirements: JSONB (hashtags, mentions, dos, donts)
- deliverables: JSONB array
- draft_due_date, final_due_date, publish_date: Timestamp
- status: Text ('pending', 'draft_submitted', 'revisions_requested', 'approved', 'published')
- attachments: JSONB array
```

---

## 🔌 API Routes

### Outreach Campaigns

**GET /api/outreach/campaigns**
- Returns all campaigns for the workspace
- Includes email template info

**POST /api/outreach/campaigns**
- Creates a new campaign
- Body: `{ name, description?, email_template_id?, status? }`

### Influencer Relationships

**GET /api/influencers/[id]/relationship**
- Returns relationship data for an influencer
- Returns null if no relationship exists

**POST /api/influencers/[id]/relationship**
- Creates or fully updates relationship data
- Body: All relationship fields

**PATCH /api/influencers/[id]/relationship**
- Partially updates relationship data
- Merges JSONB fields (custom_fields, other_contacts)
- Body: Only fields to update

### Influencer Activities

**GET /api/influencers/[id]/activities**
- Returns activity log for an influencer
- Query params: `limit` (default 50), `offset` (default 0)

**POST /api/influencers/[id]/activities**
- Logs a new activity
- Body: `{ activity_type, title, description?, metadata?, campaign_id? }`

---

## 🎨 UI Components

### 1. Influencer Dashboard (`/app/influencer/[id]`)

**Features:**
- **Header**: Avatar, name, bio, share button
- **Quick Stats**: Followers, engagement, relationship stage, activity count
- **Activity Log**: Chronological list of all interactions
  - Add notes functionality
  - Activity type icons and labels
  - Relative timestamps
- **Contact Details**: Email, phone, WhatsApp, Instagram
  - Inline editing
  - Auto-saves to relationship table
- **Notes Section**: Long-form notes with timestamps
- **Outreach History**: Placeholder for email tracking (future)

**Navigation:**
- Accessible from list detail page (click influencer name)
- Back button to return to previous page

### 2. Outreach Page (`/app/outreach`)

**Features:**
- **Campaign Grid**: Shows all campaigns with stats
  - Sent, opened, replied counts
  - Open rate and reply rate percentages
  - Status badges
- **Create Campaign Modal**: Simple name input
- **Empty State**: Helpful guidance for first-time users
- **Feature Overview**: 3-step explanation of how outreach works

**Campaign Cards:**
- Name and description
- Status badge (draft, active, paused, completed)
- Key metrics (sent, opened, replied, reply rate)
- "View Campaign" button (links to campaign detail - future)

### 3. List Detail Page (Updated)

**Changes:**
- Influencer names are now clickable links
- Links navigate to `/app/influencer/[id]`
- Hover state shows it's clickable

---

## 🔄 Data Flow

### Adding a Note to an Influencer

1. User clicks "Add Note" on influencer dashboard
2. User types note and clicks "Save Note"
3. Frontend calls `PATCH /api/influencers/[id]/relationship`
   - Appends note with timestamp to existing notes
4. Frontend calls `POST /api/influencers/[id]/activities`
   - Logs "note_added" activity
5. Both API calls update database
6. Frontend refetches data to show updated notes and activity log

### Updating Contact Details

1. User clicks "Edit" on contact details section
2. Form fields become editable
3. User updates fields and clicks "Save"
4. Frontend calls `PATCH /api/influencers/[id]/relationship`
   - Only sends changed fields
5. API merges with existing data (important for JSONB fields)
6. Frontend updates local state and exits edit mode
7. Activity log entry created automatically

### Changing Relationship Stage

1. User selects new stage from dropdown
2. Frontend calls `PATCH /api/influencers/[id]/relationship`
   - Sends `{ stage: "new_stage" }`
3. Frontend calls `POST /api/influencers/[id]/activities`
   - Logs "status_changed" activity with metadata
4. Database updated
5. Frontend refetches to show new stage and activity

---

## 🚀 Next Steps (Future Enhancements)

### Phase 1: Email Sending (Priority)
- [ ] Integrate email service provider (SendGrid recommended)
- [ ] Create email composer UI
- [ ] Implement bulk email sending from lists
- [ ] Add email template editor
- [ ] Variable substitution in templates

### Phase 2: Email Tracking
- [ ] Webhook endpoints for email events (open, click, reply, bounce)
- [ ] Update outreach_emails table on events
- [ ] Display email history on influencer dashboard
- [ ] Real-time stats updates on campaign cards

### Phase 3: Follow-up Automation
- [ ] Follow-up rule builder UI
- [ ] Background job to check for follow-ups
- [ ] Scheduled email sending
- [ ] Condition checking (only if not opened/replied)
- [ ] Follow-up chain visualization

### Phase 4: Calendar Integration
- [ ] Calendar view component
- [ ] Auto-create events when emails sent
- [ ] Manual event creation
- [ ] Reminders and notifications
- [ ] iCal export / Google Calendar sync

### Phase 5: Content Briefs
- [ ] Content brief creation UI
- [ ] Brief templates
- [ ] File attachments
- [ ] Status tracking (pending → approved → published)
- [ ] Deadline reminders

### Phase 6: Advanced Features
- [ ] Custom field category management UI
- [ ] Bulk actions (update stage for multiple influencers)
- [ ] Email A/B testing
- [ ] Advanced analytics dashboard
- [ ] Team collaboration (comments, assignments)
- [ ] Influencer dashboard sharing (public link)

---

## 📝 Database Migration Instructions

To apply the new schema to your Supabase database:

1. Open your Supabase project dashboard
2. Go to **SQL Editor**
3. Copy the contents of `supabase/outreach-schema.sql`
4. Paste into the SQL Editor
5. Click **Run**
6. Verify all tables were created successfully

**Note:** The schema includes:
- All table definitions with proper indexes
- Row Level Security (RLS) policies
- Helper functions for logging activities
- Triggers for updating campaign stats

---

## 🔒 Security Considerations

### Row Level Security (RLS)

All tables have RLS enabled with policies that:
- Allow workspace members to read/write their workspace data
- Prevent cross-workspace data access
- Use `auth.uid()` to verify user identity

### Data Validation

API routes validate:
- Required fields (name, email, etc.)
- Workspace membership
- Data types and formats

### Future Considerations

When implementing email sending:
- Rate limiting to prevent spam
- Email verification before sending
- Unsubscribe link in all emails
- GDPR compliance for storing contact data
- Encryption for sensitive fields (phone, email)

---

## 🧪 Testing Checklist

### Influencer Dashboard
- [ ] Load influencer data correctly
- [ ] Display activity log in chronological order
- [ ] Edit and save contact details
- [ ] Add notes and see them appear in activity log
- [ ] Change relationship stage
- [ ] Navigate back to lists
- [ ] Handle missing data gracefully

### Outreach Page
- [ ] Display campaigns list
- [ ] Create new campaign
- [ ] Show correct stats (sent, opened, replied)
- [ ] Calculate open rate and reply rate correctly
- [ ] Display empty state when no campaigns

### API Routes
- [ ] GET endpoints return correct data
- [ ] POST endpoints create records
- [ ] PATCH endpoints update without overwriting
- [ ] Error handling returns proper status codes
- [ ] RLS policies prevent unauthorized access

---

## 📚 TypeScript Types

All types are defined in `/src/lib/types/outreach.ts`:

- `EmailTemplate`
- `OutreachCampaign`
- `OutreachEmail`
- `FollowUpRule`
- `InfluencerRelationship`
- `InfluencerActivity`
- `CustomFieldCategory`
- `CalendarEvent`
- `ContentBrief`

Plus constants for:
- `EMAIL_STATUSES`
- `RELATIONSHIP_STAGES`
- `CAMPAIGN_STATUSES`
- `EVENT_TYPES`
- `CONTENT_BRIEF_STATUSES`
- `ACTIVITY_TYPE_LABELS`

---

## 🎯 Key Design Decisions

### 1. Workspace-Scoped Relationships
Influencer relationship data is workspace-specific, allowing different brands to have different contact info and notes for the same influencer.

### 2. JSONB for Flexibility
Custom fields, coupon codes, and metadata use JSONB to allow unlimited flexibility without schema changes.

### 3. Activity Log Pattern
All interactions are logged to a central activity table, making it easy to show a complete timeline.

### 4. Separation of Concerns
- Influencers table: Public data (followers, engagement)
- Relationships table: Private workspace data (contacts, notes)
- Activities table: Interaction history

### 5. Future-Proof Schema
Tables include fields for future features (e.g., `auto_send_email` in calendar_events) to minimize future migrations.

---

## 💡 Tips for Development

### Adding a New Activity Type

1. Add to `InfluencerActivity['activity_type']` union in `outreach.ts`
2. Add label and icon to `ACTIVITY_TYPE_LABELS`
3. Log the activity when the action occurs
4. Activity will automatically appear in the dashboard

### Adding a Custom Field

1. Update `custom_fields` JSONB in relationship record
2. Or create a custom field category for reusable fields
3. Access via `relationship.custom_fields.your_field_name`

### Debugging RLS Issues

If you get permission errors:
1. Check you're using the correct workspace_id
2. Verify the user is a member of the workspace
3. Check the RLS policy in Supabase dashboard
4. Use service role key for admin operations (seeding, etc.)

---

## 🎉 Summary

You now have a complete foundation for outreach and relationship management! The system includes:

✅ Comprehensive database schema with 9 new tables
✅ RESTful API routes for campaigns, relationships, and activities  
✅ Beautiful influencer dashboard UI
✅ Outreach campaign management page
✅ Activity logging system
✅ Contact management with inline editing
✅ Notes and relationship stage tracking
✅ Full TypeScript type safety
✅ Row Level Security for data protection

**Next priority:** Integrate an email service provider to start sending actual emails!
