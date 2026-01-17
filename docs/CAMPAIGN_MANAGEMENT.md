# Campaign Management System

## Overview

The Campaign Management system allows you to organize and track influencer marketing campaigns from start to finish. This includes managing participants, tracking content, monitoring progress, and analyzing performance.

## Features

### 1. **Campaign List** (`/app/campaigns`)
- View all campaigns in a card grid layout
- Create new campaigns with name and description
- See key metrics at a glance (influencers, response rate, open rate)
- Filter and sort campaigns by status

### 2. **Campaign Detail** (`/app/campaigns/[id]`)
A comprehensive campaign management interface with multiple tabs:

#### **Participants Tab**
- View all influencers enlisted in the campaign
- Filter by platform (Instagram, TikTok, YouTube, Twitter)
- Filter by status (Not Contacted, Draft, Sent, Opened, Replied, Published)
- See key metrics: followers, engagement rate, payment status
- Add notes and briefs for each influencer
- Bulk select and manage influencers

#### **Content Tab** (Coming Soon)
- Track influencer content submissions
- Approve or request revisions
- Monitor publishing schedules
- View content performance

#### **Progress Tab** (Coming Soon)
- Visual pipeline of campaign stages
- Track influencer journey through the funnel
- Identify bottlenecks

#### **Performance Tab** (Coming Soon)
- Detailed analytics and ROI tracking
- Engagement metrics
- Conversion tracking

#### **Requirement Tab** (Coming Soon)
- Campaign briefs and requirements
- Content guidelines
- Brand assets

#### **Links Tab** (Coming Soon)
- Track campaign URLs
- UTM parameters
- Link performance

#### **Uploads Tab** (Coming Soon)
- Campaign assets and files
- Influencer submissions
- Contracts and agreements

#### **Activity Tab** (Coming Soon)
- Timeline of all campaign activities
- Automated and manual actions
- Audit trail

## Key Metrics

### **Total Reach**
Sum of all influencer followers in the campaign

### **Estimated EMV (Earned Media Value)**
Calculated as: `(Average Likes + Average Comments) × $0.01 per engagement`

This provides an estimate of the value your campaign would have if you paid for the same level of engagement through ads.

### **Average Engagement Rate**
Average engagement rate across all campaign influencers

### **Response Rate**
Percentage of influencers who replied after being contacted

### **Budget & Spend**
- **Budget**: Total allocated budget for the campaign
- **Spend**: Amount spent so far (based on influencers contacted/paid)

## Campaign Stages

Influencers in a campaign progress through these stages:

1. **Not Contacted** - Added to campaign but not yet reached out to
2. **Draft** - Email draft prepared but not sent
3. **Sent** - Initial outreach email sent
4. **Opened** - Influencer opened the email
5. **Replied** - Influencer responded
6. **Published** - Content has been published

## API Endpoints

### Campaigns
- `GET /api/outreach/campaigns` - List all campaigns
- `POST /api/outreach/campaigns` - Create a new campaign
- `GET /api/outreach/campaigns/[id]` - Get campaign details
- `PATCH /api/outreach/campaigns/[id]` - Update campaign
- `DELETE /api/outreach/campaigns/[id]` - Delete campaign

### Campaign Influencers
- `GET /api/outreach/campaigns/[id]/influencers` - List campaign influencers
- `POST /api/outreach/campaigns/[id]/influencers` - Add influencers to campaign
- `PATCH /api/outreach/campaigns/[id]/influencers/[influencerId]` - Update influencer status
- `DELETE /api/outreach/campaigns/[id]/influencers/[influencerId]` - Remove influencer

### Campaign Statistics
- `GET /api/outreach/campaigns/[id]/stats` - Get campaign statistics and analytics

## Database Schema

### `outreach_campaigns` Table
```sql
- id: uuid (primary key)
- workspace_id: uuid (foreign key)
- name: text
- description: text
- email_template_id: uuid (foreign key, optional)
- status: enum ('draft', 'active', 'paused', 'completed')
- total_sent: integer
- total_delivered: integer
- total_opened: integer
- total_replied: integer
- total_bounced: integer
- created_by: uuid
- created_at: timestamptz
- updated_at: timestamptz
```

### `campaign_influencers` Table
```sql
- id: uuid (primary key)
- campaign_id: uuid (foreign key)
- influencer_id: uuid (foreign key)
- email_subject: text
- email_body: text
- email_status: text ('not_contacted', 'draft', 'sent', 'opened', 'replied')
- sent_at: timestamptz
- created_at: timestamptz
- updated_at: timestamptz
- UNIQUE(campaign_id, influencer_id)
```

## Usage Examples

### Creating a Campaign
1. Navigate to `/app/campaigns`
2. Click "New Campaign"
3. Enter campaign name and description
4. Click "Create Campaign"

### Adding Influencers
1. Open a campaign
2. Click "Add influencers" button
3. Select influencers from your lists or search
4. Influencers are added with "Not Contacted" status

### Tracking Progress
1. Use the platform filters to segment by social network
2. Use the status filter to see influencers at each stage
3. Update status as you progress through outreach
4. Monitor key metrics in the header

## Future Enhancements

- [ ] Email template integration
- [ ] Automated follow-up sequences
- [ ] Content approval workflow
- [ ] Payment tracking
- [ ] Contract management
- [ ] Advanced analytics and reporting
- [ ] Export campaign reports
- [ ] Campaign templates
- [ ] Bulk actions (email, status updates)
- [ ] Calendar integration for deadlines
- [ ] Slack/email notifications
- [ ] Custom fields for campaign data

## Best Practices

1. **Set Clear Goals**: Define what success looks like for each campaign
2. **Segment by Platform**: Different platforms may require different approaches
3. **Track Everything**: Update statuses regularly to maintain accurate data
4. **Use Notes**: Document important conversations and agreements
5. **Monitor EMV**: Use this metric to justify campaign ROI
6. **Regular Reviews**: Check campaign progress weekly
7. **Follow Up**: Don't let leads go cold - track and follow up systematically
