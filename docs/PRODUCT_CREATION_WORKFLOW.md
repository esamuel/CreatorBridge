# Product Creation & Launch Content Management Workflow

## Overview
This document addresses the complete workflow for creating products and managing the 14-day launch content generation process for CreatorBridge's Marketing Engine.

**Example Product:** Hunger Crushing Meals: The Science & Sass Blueprint
- 5 Modules with multiple Videos
- Deliverables: Videos, Workbooks, PDFs, Quick Guides
- 14-day Launch Content Sequence

---

## 1. Where All Creations Are Stored

### Database Storage Structure

#### A. Product Storage (`creator_products` table)
**Location:** Supabase database → `creator_products` table

**What's Stored:**
```sql
- id (UUID)
- influencer_id (reference to creator)
- product_name (e.g., "Hunger Crushing Meals: The Science & Sass Blueprint")
- product_type (e.g., 'digital_course')
- product_description (full description)
- product_outline (JSONB) ← Contains all modules, videos, deliverables
- audience_analysis (JSONB)
- pricing_tiers (JSONB)
- status ('draft', 'proposed', 'in_development', 'launched', 'archived')
- created_at, updated_at
```

**Product Outline Structure (JSONB):**
```json
{
  "modules": [
    {
      "module_number": 1,
      "title": "Ditching Diet Dogma & Embracing HCC",
      "videos": [
        {
          "title": "The Truth About Hunger & Cravings",
          "duration": "12 minutes",
          "key_points": ["..."]
        },
        {
          "title": "Intro to the HCC Framework",
          "duration": "15 minutes",
          "key_points": ["..."]
        }
      ],
      "deliverables": [
        {
          "type": "workbook",
          "title": "My Diet History & Food Freedom Goals"
        },
        {
          "type": "pdf",
          "title": "HCC Quick Guide"
        }
      ]
    }
  ],
  "total_deliverables": {
    "video_hours": "5+",
    "workbooks": 3,
    "pdfs": 2,
    "guides": 1
  }
}
```

#### B. Content Sequence Storage (`content_sequences` table)
**Location:** Supabase database → `content_sequences` table

**What's Stored:**
```sql
- id (UUID)
- product_id (reference to creator_products)
- influencer_id (reference to creator)
- sequence_type ('launch', 'teaser', 'evergreen', etc.)
- duration_days (14 for launch sequences)
- content_items (JSONB) ← All 14 days of content
- strategy_overview (JSONB)
- predicted_reach_min, predicted_reach_max
- predicted_engagement_rate, predicted_conversion_rate
- status ('draft', 'scheduled', 'active', 'completed', 'paused')
- created_at, updated_at
```

**Content Items Structure (JSONB):**
```json
{
  "content_items": [
    {
      "day": 1,
      "title": "I have something BIG dropping next week! 🔥",
      "platform": "instagram",
      "content_type": "story",
      "caption": "Get ready for the ultimate home transformation!...",
      "visual_description": "Gradient background with bold text overlay",
      "call_to_action": "Are you ready to transform at home?",
      "interactive_elements": ["poll", "question_sticker"],
      "hashtags": ["#homeworkout", "#fitness", "#comingsoon"],
      "best_posting_time": "18:00",
      "strategy_note": "Build curiosity and anticipation"
    },
    {
      "day": 2,
      "title": "...",
      // ... 13 more days
    }
  ],
  "strategy_overview": {
    "phases": [
      {
        "name": "Curiosity & Anticipation",
        "days": [1, 2, 3],
        "goal": "Generate buzz without revealing product"
      },
      {
        "name": "Problem Awareness",
        "days": [4, 5, 6],
        "goal": "Highlight pain points"
      }
      // ... more phases
    ]
  }
}
```

### Viewing & Testing Created Content

#### Current Implementation Status:
✅ **Product Creation:** Fully functional
✅ **Content Generation:** Fully functional  
⚠️ **Content Viewing:** Partially implemented
❌ **Content Editing:** Not yet implemented
❌ **Individual Day Management:** Not yet implemented

#### Where to View Content:

1. **Marketing Engine Dashboard**
   - Path: `/app/marketing-engine`
   - Shows: Recent projects table with product status
   - **Issue:** Currently shows mock data, needs to connect to real database

2. **Content Calendar View**
   - Path: `/app/marketing-engine/content/calendar`
   - Shows: 14-day calendar with all posts
   - **Issue:** Needs to load from `content_sequences` table

3. **Content Generation Page**
   - Path: `/app/marketing-engine/content/generate`
   - Shows: AI analysis progress and generated content
   - **Status:** Working but content not persisted to database yet

---

## 2. Building the 14-Day Launch Content

### Current Generation Flow:

```
User Clicks "Generate Launch Content"
         ↓
1. Load Product Details (from creator_products table)
         ↓
2. Load Influencer Profile (voice, audience data)
         ↓
3. AI Analysis Steps:
   ✓ Creator voice profile loaded
   ✓ Product details imported
   ✓ Audience insights analyzed
   ✓ Optimal posting times identified
   ⏳ Generating story sequence...
         ↓
4. AI Content Generator Service
   - Calls Gemini API with product + influencer data
   - Generates 14 days of content
   - Each day includes:
     * Title/hook
     * Caption/copy
     * Visual description
     * CTA (call-to-action)
     * Interactive elements (polls, questions)
     * Hashtags
     * Best posting time
     * Strategy note
         ↓
5. Save to Database (content_sequences table)
         ↓
6. Display in Calendar View
```

### AI Prompt Structure:

The `content-generator.ts` service builds a comprehensive prompt including:
- Product details (all modules, deliverables)
- Creator's voice/tone profile
- Audience demographics and interests
- Launch sequence type (14-day launch)
- Platform requirements (Instagram stories)

**Output Format:**
```json
{
  "strategy_overview": {
    "phases": [...],
    "key_themes": [...],
    "conversion_strategy": "..."
  },
  "content_items": [
    // 14 days of content
  ]
}
```

---

## 3. Day-by-Day Content Display (Carousel/Clickable)

### Proposed Implementation:

#### Option A: Carousel View (Recommended)
**Visual Design:**
- Horizontal scrollable carousel
- Each card represents one day
- Swipe left/right to navigate
- Shows preview of content with day number

**Features:**
- Day number badge (Day 1, Day 2, etc.)
- Content preview (first 100 characters)
- Visual thumbnail/emoji
- Platform icon (Instagram)
- Posting time
- Quick actions (Edit, Preview, Schedule)

#### Option B: Accordion/Expandable List
**Visual Design:**
- Vertical list of 14 days
- Click to expand/collapse each day
- Shows full content when expanded

#### Option C: Grid View with Modal
**Visual Design:**
- 7x2 grid of day cards
- Click opens modal with full content
- Navigate between days in modal

### Recommended: Hybrid Approach
- **Default View:** Carousel for quick browsing
- **Detail View:** Click day → Opens modal with full content
- **Edit Mode:** In-place editing with AI refinement

---

## Current Issues & Gaps

### 🔴 Critical Issues:

1. **No Database Persistence**
   - Generated content not saved to `content_sequences` table
   - Lost on page refresh

2. **No Content Retrieval**
   - Calendar page doesn't load from database
   - Shows mock data only

3. **No Individual Day Editing**
   - Can't edit specific days
   - Can't regenerate single posts

4. **No Product-Content Linking**
   - Content sequences not properly linked to products
   - Can't view "all content for Product X"

### ⚠️ Medium Priority:

5. **No Content Preview**
   - Can't see how content will look on Instagram
   - No visual mockup generator

6. **No Scheduling Integration**
   - Can't schedule posts to actual platforms
   - No calendar export

7. **No Performance Tracking**
   - Can't track which days performed best
   - No A/B testing capability

---

## Proposed Solutions

### Phase 1: Fix Core Functionality (Week 1)

#### 1.1 Database Persistence
**File:** `src/app/api/marketing-engine/content/generate/route.ts`

```typescript
// After AI generates content:
const { data, error } = await supabase
  .from('content_sequences')
  .insert({
    product_id: productId,
    influencer_id: influencerId,
    sequence_type: 'launch',
    duration_days: 14,
    content_items: generatedContent.content_items,
    strategy_overview: generatedContent.strategy_overview,
    predicted_reach_min: predictions.reach_min,
    predicted_reach_max: predictions.reach_max,
    predicted_engagement_rate: predictions.engagement_rate,
    predicted_conversion_rate: predictions.conversion_rate,
    status: 'draft'
  })
  .select()
  .single();
```

#### 1.2 Content Retrieval
**File:** `src/app/app/marketing-engine/content/calendar/page.tsx`

```typescript
// Load content sequences from database
const { data: sequences, error } = await supabase
  .from('content_sequences')
  .select(`
    *,
    creator_products (
      product_name,
      product_type
    ),
    influencers (
      full_name,
      profile_picture_url
    )
  `)
  .eq('status', 'draft')
  .order('created_at', { ascending: false });
```

#### 1.3 Product-Content Dashboard
**New File:** `src/app/app/marketing-engine/products/[id]/page.tsx`

Shows:
- Product details
- All content sequences for this product
- Quick actions (Generate more content, Edit product, Launch)

### Phase 2: Enhanced Viewing (Week 2)

#### 2.1 Day-by-Day Carousel Component
**New File:** `src/components/marketing-engine/content-carousel.tsx`

Features:
- Swipeable carousel
- Day navigation
- Content preview
- Edit button per day

#### 2.2 Content Detail Modal
**New File:** `src/components/marketing-engine/content-detail-modal.tsx`

Shows:
- Full content for selected day
- Visual mockup (Instagram story preview)
- Edit capabilities
- AI refinement options

#### 2.3 Instagram Story Preview
**New File:** `src/components/marketing-engine/instagram-preview.tsx`

Renders:
- Mobile phone frame
- Instagram UI
- Content as it would appear
- Interactive elements preview

### Phase 3: Advanced Features (Week 3-4)

#### 3.1 Individual Day Editing
- Click "Edit" on any day
- Modify caption, hashtags, CTA
- "Refine with AI" button
- Save changes to database

#### 3.2 Content Regeneration
- "Regenerate this day" button
- Keeps strategy, new creative
- A/B testing variants

#### 3.3 Bulk Operations
- Select multiple days
- Bulk edit hashtags
- Bulk schedule
- Export to CSV

#### 3.4 Calendar Integration
- Export to Google Calendar
- Schedule to Buffer/Hootsuite
- Auto-post integration

---

## Testing & Correction Workflow

### For Creators to Review Content:

1. **Product Review Page**
   ```
   /app/marketing-engine/products/[id]
   ```
   - View product outline
   - See all generated content sequences
   - Status indicators

2. **Content Approval Flow**
   ```
   Draft → Review → Approved → Scheduled → Published
   ```
   - Each day has approval checkbox
   - Comments/feedback per day
   - Request AI refinement

3. **Correction Methods**

   **Method A: Manual Edit**
   - Click day card
   - Edit text fields
   - Save changes

   **Method B: AI Refinement**
   - Select day
   - Provide feedback: "Make it more casual"
   - AI regenerates with feedback

   **Method C: Regenerate**
   - Click "Regenerate Day X"
   - AI creates new version
   - Compare old vs new

4. **Version History**
   - Track all edits
   - Revert to previous version
   - See who made changes

---

## Database Queries for Common Operations

### Get All Content for a Product
```sql
SELECT cs.*, cp.product_name, i.full_name
FROM content_sequences cs
JOIN creator_products cp ON cs.product_id = cp.id
JOIN influencers i ON cs.influencer_id = i.id
WHERE cs.product_id = 'product-uuid-here'
ORDER BY cs.created_at DESC;
```

### Get Specific Day's Content
```sql
SELECT 
  content_items->>(day_number - 1) as day_content
FROM content_sequences
WHERE id = 'sequence-uuid-here';
```

### Update Single Day
```sql
UPDATE content_sequences
SET content_items = jsonb_set(
  content_items,
  '{0}',  -- Day 1 (0-indexed)
  '{"day": 1, "title": "New title", ...}'::jsonb
)
WHERE id = 'sequence-uuid-here';
```

---

## UI/UX Recommendations

### Content Calendar View Improvements:

1. **Filter Options**
   - By product
   - By status (draft, scheduled, published)
   - By date range
   - By creator

2. **Visual Indicators**
   - Color coding by strategy phase
   - Icons for content type
   - Badges for status
   - Warning for missing elements

3. **Quick Actions**
   - Hover to preview
   - Right-click context menu
   - Drag to reorder days
   - Duplicate day

4. **Bulk Selection**
   - Checkbox on each day
   - "Select all" option
   - Bulk actions toolbar

### Day Detail View:

```
┌─────────────────────────────────────┐
│  Day 3 of 14        [Edit] [Delete] │
├─────────────────────────────────────┤
│  📱 Instagram Story Preview          │
│  ┌─────────────────────┐            │
│  │                     │            │
│  │  [Visual Mockup]    │            │
│  │                     │            │
│  └─────────────────────┘            │
│                                     │
│  📝 Content Details                 │
│  Title: "..."                       │
│  Caption: "..."                     │
│  Hashtags: #tag1 #tag2              │
│  CTA: "..."                         │
│  Interactive: [Poll] [Question]     │
│                                     │
│  ⏰ Posting Time: 6:00 PM           │
│  📊 Strategy: Build anticipation    │
│                                     │
│  [Refine with AI] [Regenerate]     │
└─────────────────────────────────────┘
```

---

## Next Steps

### Immediate Actions (This Week):

1. ✅ Review this document
2. ⬜ Implement database persistence for content sequences
3. ⬜ Connect calendar view to real data
4. ⬜ Create product detail page with content list

### Short-term (Next 2 Weeks):

5. ⬜ Build day-by-day carousel component
6. ⬜ Implement content detail modal
7. ⬜ Add Instagram story preview
8. ⬜ Enable individual day editing

### Medium-term (Next Month):

9. ⬜ Add AI refinement for individual days
10. ⬜ Implement version history
11. ⬜ Build approval workflow
12. ⬜ Add scheduling integration

---

## Questions for Discussion

1. **Storage Priority:** Should we store generated images/visuals, or just descriptions?
2. **Editing Scope:** How much manual editing should be allowed vs. AI regeneration?
3. **Approval Process:** Single approver (creator) or multi-step (creator → platform)?
4. **Platform Expansion:** Start with Instagram only, or multi-platform from day 1?
5. **Performance Tracking:** Should we track actual performance vs. predictions?

---

## Summary

### Your Questions Answered:

**Q1: Where will all the creations be stored?**
- **Products:** `creator_products` table (product outline as JSONB)
- **Content:** `content_sequences` table (14 days as JSONB array)
- **Viewing:** Product detail page + Content calendar page
- **Testing:** Need to implement content approval workflow

**Q2: The system builds 14-day launch content and story sequence is rolling?**
- **Yes:** AI generates complete 14-day sequence in one go
- **Process:** Analysis → Generation → Storage → Display
- **Current Status:** Generation works, storage needs implementation

**Q3: Day 1, 2, 3 content should show in carousel or by clicking day number?**
- **Recommended:** Hybrid approach
  - Carousel for overview (swipe through days)
  - Click day → Opens detailed modal
  - Both views show day number, preview, and quick actions
- **Alternative:** Accordion list (click to expand each day)

The core infrastructure is in place, but we need to:
1. Connect generated content to database
2. Build viewing/editing interfaces
3. Implement approval workflow
4. Add testing/correction capabilities
