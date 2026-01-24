## CreatorBridge

CreatorBridge is an AI-powered workspace that helps brands discover, organize, and collaborate with creators across campaigns, from first outreach to final payment.

### Quick Start

1. **Set up Supabase**
   - Create a project at [supabase.com](https://supabase.com)
   - Copy your project URL and keys

2. **Configure environment**
   ```bash
   cp .env.example .env.local
   ```
   Fill in:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (for seeding)

3. **Create database tables**
   - Open Supabase SQL Editor
   - Run the contents of `supabase/schema.sql`

4. **Seed the database with influencers**
   ```bash
   npm install
   npm run seed:demo     # 1,000 influencers (quick test)
   # or
   npm run seed:full     # 300,000 influencers (full dataset)
   ```

5. **Start the app**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000)

---

### Features

- **Multi-Platform Influencer Search**: Search influencers across **Instagram**, **TikTok**, **YouTube**, and **X (Twitter)**
  - Real-time API integration for @username searches
  - 300K+ pre-seeded Instagram profiles
  - Advanced filters (followers, engagement, location, niche, etc.)
  - See [Multi-Platform Search Guide](docs/MULTI_PLATFORM_SEARCH.md) for setup
- **Micro Influencer Audit System**: Comprehensive vetting framework with Reels metrics
  - Track last 12 Reels performance (views, engagement, retention, saves, shares)
  - Automated quality scoring (brand fit, safety, authenticity, growth stability)
  - ROI calculations (CPV, CPM, CPE, ROAS estimates)
  - Structured audit checklist with go/no-go/test decisions
  - See [Audit System Guide](docs/AUDIT_SYSTEM.md) for details
- **Lists CRM**: Save creators to lists, add tags and notes
- **Influencer Dashboards**: Centralized view of each influencer with contact details, activity log, and notes
- **Outreach Campaigns**: Create and manage email outreach campaigns with performance tracking
- **Relationship Management**: Track contact details, relationship stages, and all interactions
- **Activity Logging**: Automatic timeline of all influencer interactions
- **Calendar**: Plan content deliverables and follow-ups (coming soon)
- **Campaigns**: Track campaign performance and EMV
- **Credit Packs**: Usage-based billing (PayPal integration coming)

### New! Outreach & Relationship Management

See `docs/OUTREACH_SUMMARY.md` for a complete overview of the new features.

**Quick Setup:**
1. Run `supabase/outreach-schema.sql` in Supabase SQL Editor
2. Navigate to `/app/outreach` to create campaigns
3. Click any influencer name in your lists to view their dashboard
4. Add contact details, notes, and track relationship stages

**Documentation:**
- 📖 [Setup Guide](docs/OUTREACH_SETUP.md) - Get started in 5 minutes
- 📚 [Full Documentation](docs/OUTREACH_IMPLEMENTATION.md) - Complete technical guide
- 📅 [Calendar Recommendations](docs/CALENDAR_FOLLOWUP_RECOMMENDATION.md) - Follow-up system design


### Tech Stack

- **Frontend**: Next.js 16, TypeScript, Tailwind CSS
- **Database**: Supabase (Postgres)
- **Auth**: Supabase Auth (magic link + Google)
- **Payments**: PayPal (planned)

---

### Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run seed:demo` | Seed 1,000 test influencers |
| `npm run seed:full` | Seed 300,000 influencers |
| `npm run lint` | Run ESLint |
