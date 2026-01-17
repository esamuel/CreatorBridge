# Calendar & Follow-up System - Detailed Recommendation

## 🎯 Executive Summary

Based on your requirements for "adding the calendar option for follow-up," I recommend implementing a **Hybrid Approach** that combines:

1. **Automated follow-up scheduling** (set it and forget it)
2. **Visual calendar interface** (see all activities at a glance)
3. **Smart notifications** (get reminded before actions)
4. **Manual override capability** (maintain control when needed)

This gives you the best of both worlds: automation to save time, and flexibility to personalize when it matters.

---

## 📅 Recommended Architecture

### Phase 1: Calendar View (Immediate Priority)

Build a visual calendar that shows:
- **Scheduled follow-ups** (auto-created when emails sent)
- **Content deadlines** (from content briefs)
- **Meetings and calls** (manually added)
- **Payment due dates** (campaign milestones)

**Key Features:**
- Month, week, and day views
- Color-coded by event type
- Click event to view details or take action
- Drag-and-drop to reschedule
- Quick actions: "Send now", "Reschedule", "Mark complete"

**Technical Implementation:**
```typescript
// Calendar component structure
<Calendar>
  <CalendarHeader /> {/* Month/Week/Day toggle, navigation */}
  <CalendarGrid>
    {events.map(event => (
      <CalendarEvent
        event={event}
        onReschedule={handleReschedule}
        onComplete={handleComplete}
        onSendNow={handleSendFollowUp}
      />
    ))}
  </CalendarGrid>
  <EventDetailsModal /> {/* Click event to see full details */}
</Calendar>
```

### Phase 2: Auto-Follow-up Creation (High Priority)

When an outreach email is sent, automatically create calendar events:

**Example Flow:**
1. User sends email to @influencer_name
2. System creates 3 calendar events:
   - **Day 3**: "Follow-up #1 with @influencer_name" (if no reply)
   - **Day 7**: "Follow-up #2 with @influencer_name" (if still no reply)
   - **Day 14**: "Final follow-up with @influencer_name" (if still no reply)

**Smart Conditions:**
- If influencer opens email → Change event color to yellow (warm lead)
- If influencer replies → Auto-cancel all follow-up events
- If influencer clicks link → Add note to event "Showed interest"

**Database:**
```sql
-- Auto-created events linked to emails
INSERT INTO calendar_events (
  workspace_id,
  influencer_id,
  outreach_email_id,
  title,
  event_type,
  start_time,
  is_auto_created,
  auto_send_email,
  status
) VALUES (
  workspace_id,
  influencer_id,
  email_id,
  'Follow-up #1 with @influencer_name',
  'follow_up',
  NOW() + INTERVAL '3 days',
  true,
  false, -- Don't auto-send, just remind
  'scheduled'
);
```

### Phase 3: Smart Notifications (Medium Priority)

Send reminders before follow-ups are due:

**Notification Types:**
1. **Browser Push Notifications** (when app is open)
2. **Email Reminders** (daily digest of upcoming tasks)
3. **In-App Notifications** (bell icon with badge count)

**Example Notifications:**
- "⏰ Follow-up with @influencer_name is due in 1 hour"
- "📅 You have 5 follow-ups scheduled for today"
- "✅ @influencer_name replied! Follow-up cancelled."

**User Preferences:**
```typescript
interface NotificationPreferences {
  browser_push: boolean;
  email_digest: boolean;
  digest_time: string; // "09:00"
  reminder_minutes_before: number; // 60 = 1 hour
  notify_on_reply: boolean;
  notify_on_open: boolean;
}
```

### Phase 4: Automation Engine (Future)

Fully automated follow-up sending (optional, user can enable/disable):

**How It Works:**
1. User enables "Auto-send follow-ups" on a campaign
2. System checks every hour for events where:
   - `auto_send_email = true`
   - `start_time <= NOW()`
   - `status = 'scheduled'`
   - Conditions met (e.g., no reply received)
3. System sends email automatically
4. Updates event status to 'completed'
5. Logs activity

**Safety Features:**
- Preview before enabling auto-send
- Daily limit (max 50 auto-sends per day)
- Pause button (stop all automation immediately)
- Undo window (cancel within 5 minutes of sending)

---

## 🎨 UI/UX Design Recommendations

### Calendar Page Layout

```
┌─────────────────────────────────────────────────────────────┐
│  Calendar                                    [+ New Event]   │
├─────────────────────────────────────────────────────────────┤
│  [Month] [Week] [Day]    ← January 2026 →    [Today]        │
├─────────────────────────────────────────────────────────────┤
│  Sun    Mon    Tue    Wed    Thu    Fri    Sat              │
├─────────────────────────────────────────────────────────────┤
│         1      2      3      4      5      6                 │
│                       📧 Follow-up                           │
│                       @influencer1                           │
│                                                              │
│  7      8      9      10     11     12     13                │
│         📅 Content    📞 Call               💰 Payment       │
│         Deadline      @influencer2         Due              │
│                                                              │
│  14     15     16     17     18     19     20                │
│  ...                                                         │
└─────────────────────────────────────────────────────────────┘
```

### Event Card (Click to Expand)

```
┌─────────────────────────────────────────────────────────┐
│  ✉️ Follow-up #1 with @influencer_name                  │
│  📅 Jan 15, 2026 at 10:00 AM                            │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│  Status: Scheduled                                       │
│  Type: Follow-up                                         │
│  Campaign: Summer 2026 Launch                            │
│                                                          │
│  Original email sent: Jan 12, 2026                       │
│  Status: Delivered, not opened                           │
│                                                          │
│  [Send Follow-up Now]  [Reschedule]  [Cancel]           │
└─────────────────────────────────────────────────────────┘
```

### Quick Actions Menu (Right-click or long-press)

```
┌─────────────────────────┐
│  Send email now         │
│  Reschedule for later   │
│  Mark as completed      │
│  Cancel this event      │
│  View influencer        │
│  Add note               │
└─────────────────────────┘
```

---

## 🔔 Notification System Design

### In-App Notifications

**Bell Icon in Header:**
```
🔔 (3)  ← Badge shows unread count
```

**Notification Dropdown:**
```
┌─────────────────────────────────────────────────────────┐
│  Notifications                          [Mark all read]  │
├─────────────────────────────────────────────────────────┤
│  ⏰ Follow-up due in 1 hour                              │
│     @influencer_name - Summer Campaign                   │
│     [Send Now] [Snooze]                    1h ago        │
├─────────────────────────────────────────────────────────┤
│  ✅ @influencer_name replied!                            │
│     Follow-up cancelled automatically                    │
│     [View Reply]                           2h ago        │
├─────────────────────────────────────────────────────────┤
│  📅 5 follow-ups scheduled for tomorrow                  │
│     [View Calendar]                        Yesterday     │
└─────────────────────────────────────────────────────────┘
```

### Email Digest (Daily Summary)

**Subject:** Your CreatorBridge Daily Digest - 5 tasks for today

**Body:**
```
Good morning! 👋

You have 5 follow-ups scheduled for today:

🕐 10:00 AM - Follow-up with @influencer1 (Summer Campaign)
   → Original email sent 3 days ago, not opened
   [Send Follow-up] [Reschedule]

🕑 2:00 PM - Follow-up with @influencer2 (Winter Campaign)
   → Original email opened but no reply
   [Send Follow-up] [Reschedule]

📅 Upcoming This Week:
- 3 content deadlines
- 2 payment due dates
- 1 scheduled call

[View Full Calendar]
```

---

## 🤖 Automation Rules Engine

### Rule Builder UI

Allow users to create custom follow-up sequences:

```
┌─────────────────────────────────────────────────────────┐
│  Follow-up Sequence Builder                             │
├─────────────────────────────────────────────────────────┤
│  Campaign: Summer 2026 Launch                            │
│                                                          │
│  ┌────────────────────────────────────────────────────┐ │
│  │  Follow-up #1                                       │ │
│  │  Wait: [3] days after initial email                 │ │
│  │  Only send if: ☑ Not opened  ☑ Not replied         │ │
│  │  Template: [Initial Follow-up ▼]                    │ │
│  │  [Remove]                                           │ │
│  └────────────────────────────────────────────────────┘ │
│                                                          │
│  ┌────────────────────────────────────────────────────┐ │
│  │  Follow-up #2                                       │ │
│  │  Wait: [7] days after previous email                │ │
│  │  Only send if: ☑ Not opened  ☑ Not replied         │ │
│  │  Template: [Second Follow-up ▼]                     │ │
│  │  [Remove]                                           │ │
│  └────────────────────────────────────────────────────┘ │
│                                                          │
│  [+ Add Follow-up]                                       │
│                                                          │
│  Automation: ○ Manual (remind me)  ● Auto-send          │
│                                                          │
│  [Save Sequence]  [Cancel]                               │
└─────────────────────────────────────────────────────────┘
```

### Example Rules

**Rule 1: Gentle Persistence**
- Day 3: Follow-up #1 (if not opened)
- Day 7: Follow-up #2 (if not replied)
- Day 14: Final follow-up (if not replied)

**Rule 2: Aggressive Outreach**
- Day 2: Follow-up #1 (if not opened)
- Day 4: Follow-up #2 (if not replied)
- Day 6: Follow-up #3 (if not replied)
- Day 10: Final follow-up (if not replied)

**Rule 3: Warm Lead Nurture**
- Day 5: Follow-up #1 (if opened but not replied)
- Day 12: Follow-up #2 (if still no reply)

---

## 🔧 Technical Implementation

### Calendar Event Creation (When Email Sent)

```typescript
// In email sending function
async function sendOutreachEmail(emailData) {
  // 1. Send email
  const email = await createOutreachEmail(emailData);
  
  // 2. Get follow-up rules for campaign
  const rules = await getFollowUpRules(emailData.campaign_id);
  
  // 3. Create calendar events for each rule
  for (const rule of rules) {
    await createCalendarEvent({
      workspace_id: emailData.workspace_id,
      influencer_id: emailData.influencer_id,
      outreach_email_id: email.id,
      campaign_id: emailData.campaign_id,
      title: `${rule.name} with @${influencer.username}`,
      event_type: 'follow_up',
      start_time: addDays(new Date(), rule.delay_days),
      is_auto_created: true,
      auto_send_email: rule.auto_send_enabled,
      reminder_enabled: true,
      reminder_minutes_before: 60,
      status: 'scheduled',
    });
  }
}
```

### Background Job (Check for Due Follow-ups)

```typescript
// Run every hour via cron job
async function processScheduledFollowUps() {
  // Get events due in next hour
  const dueEvents = await supabase
    .from('calendar_events')
    .select('*, outreach_emails(*), influencers(*)')
    .eq('event_type', 'follow_up')
    .eq('status', 'scheduled')
    .lte('start_time', addHours(new Date(), 1))
    .gte('start_time', new Date());
  
  for (const event of dueEvents) {
    // Check conditions
    const originalEmail = event.outreach_emails;
    
    if (originalEmail.status === 'replied') {
      // Cancel event - they already replied
      await cancelEvent(event.id);
      continue;
    }
    
    if (event.auto_send_email) {
      // Auto-send follow-up
      await sendFollowUpEmail(event);
      await markEventComplete(event.id);
    } else {
      // Send reminder notification
      await sendNotification({
        user_id: event.created_by,
        title: 'Follow-up due soon',
        message: `Follow-up with @${event.influencers.username} is due in 1 hour`,
        action_url: `/app/influencer/${event.influencer_id}`,
      });
    }
  }
}
```

### Webhook Handler (Email Opened/Replied)

```typescript
// POST /api/webhooks/email-events
export async function POST(request: Request) {
  const event = await request.json();
  
  if (event.type === 'email.replied') {
    // Cancel all pending follow-ups for this email thread
    await supabase
      .from('calendar_events')
      .update({ status: 'cancelled' })
      .eq('outreach_email_id', event.email_id)
      .eq('event_type', 'follow_up')
      .eq('status', 'scheduled');
    
    // Notify user
    await sendNotification({
      title: '🎉 Reply received!',
      message: `@${event.influencer_username} replied to your email`,
    });
  }
  
  if (event.type === 'email.opened') {
    // Update calendar event color/priority
    await supabase
      .from('calendar_events')
      .update({ 
        metadata: { ...metadata, email_opened: true }
      })
      .eq('outreach_email_id', event.email_id);
  }
  
  return new Response('OK');
}
```

---

## 📊 Analytics & Insights

### Calendar Analytics Dashboard

Show users how effective their follow-up strategy is:

```
┌─────────────────────────────────────────────────────────┐
│  Follow-up Performance                                   │
├─────────────────────────────────────────────────────────┤
│  This Month:                                             │
│  • 45 follow-ups sent                                    │
│  • 23 replies received (51% reply rate)                  │
│  • Average time to reply: 2.3 days                       │
│  • Most effective: Follow-up #1 (65% reply rate)         │
│                                                          │
│  📈 Reply Rate by Follow-up Number:                      │
│  Follow-up #1: ████████████████ 65%                     │
│  Follow-up #2: ████████ 35%                              │
│  Follow-up #3: ████ 18%                                  │
│                                                          │
│  💡 Insight: Most replies come within 3 days of the      │
│     initial email. Consider shortening your follow-up    │
│     delay from 7 days to 3 days.                         │
└─────────────────────────────────────────────────────────┘
```

---

## 🎯 Recommended Implementation Order

### Week 1-2: Foundation
1. ✅ Database schema (already done!)
2. ✅ API routes for calendar events
3. ✅ Basic calendar view component
4. Calendar event CRUD operations

### Week 3-4: Auto-Creation
5. Auto-create events when emails sent
6. Follow-up rule builder UI
7. Event status updates based on email events

### Week 5-6: Notifications
8. In-app notification system
9. Browser push notifications
10. Email digest functionality

### Week 7-8: Automation
11. Background job for checking due events
12. Auto-send functionality (optional)
13. Webhook handlers for email events

### Week 9-10: Polish
14. Analytics dashboard
15. Bulk operations (reschedule multiple events)
16. iCal export / Google Calendar sync

---

## 💡 Pro Tips

### 1. Start Manual, Add Automation Later
Begin with manual follow-ups (calendar just reminds you). Once users are comfortable, introduce auto-send as an opt-in feature.

### 2. Use Color Coding Effectively
- 🔵 Blue: Scheduled follow-up (not yet sent)
- 🟡 Yellow: Email opened, no reply (warm lead)
- 🟢 Green: Replied (success!)
- 🔴 Red: Overdue follow-up
- ⚫ Gray: Cancelled/completed

### 3. Make Rescheduling Easy
Drag-and-drop to reschedule. Click "Snooze 1 day" for quick delays.

### 4. Batch Operations
Allow users to select multiple events and:
- Reschedule all to next week
- Cancel all for a specific campaign
- Change reminder time for all

### 5. Smart Defaults
- Default follow-up: 3 days after initial email
- Default reminder: 1 hour before event
- Default sequence: 3, 7, 14 days

---

## 🚀 Quick Win: Minimal Viable Calendar

If you want to ship fast, here's the absolute minimum:

**Week 1:**
1. Calendar view showing events
2. Create event manually
3. Mark event as complete

**Week 2:**
4. Auto-create follow-up event when email sent (3 days later)
5. Show notification 1 hour before event

**Week 3:**
6. Click event → Quick action to send follow-up email
7. Auto-cancel event if influencer replies

That's it! You now have a functional calendar-based follow-up system.

---

## 📝 Summary

**Best Approach:** Hybrid system with:
- ✅ Visual calendar for all events
- ✅ Auto-created follow-up events
- ✅ Smart notifications before due
- ✅ Manual control (send now, reschedule, cancel)
- ✅ Optional automation (auto-send if enabled)

**Key Benefits:**
- Never miss a follow-up
- See all outreach activities in one place
- Maintain personal touch when needed
- Scale with automation when ready

**Next Steps:**
1. Build calendar view component
2. Implement auto-event creation
3. Add notification system
4. Test with real campaigns

The database schema is already in place. You're ready to build! 🎉
