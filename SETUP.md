# CreatorBridge - Quick Setup Guide

## 🚀 5-Minute Setup

### Step 1: Create Supabase Project

1. Go to [supabase.com](https://supabase.com) → Sign in
2. Click **"New Project"**
3. Fill in:
   - **Name**: `creatorbridge`
   - **Database Password**: (save this!)
   - **Region**: Choose closest to your users
4. Click **"Create new project"** (wait ~2 minutes)

---

### Step 2: Get Your Keys

1. In Supabase Dashboard, go to **Settings** → **API**
2. Copy these values:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role** key → `SUPABASE_SERVICE_ROLE_KEY`

---

### Step 3: Configure Environment

Create `.env.local` in the project root:

```bash
cp .env.example .env.local
```

Then edit `.env.local` and add your keys:

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...your_anon_key...
SUPABASE_SERVICE_ROLE_KEY=eyJ...your_service_role_key...

# Instagram Graph (Business Discovery)
INSTAGRAM_GRAPH_ACCESS_TOKEN=YOUR_LONG_LIVED_TOKEN
INSTAGRAM_GRAPH_USER_ID=YOUR_IG_USER_ID
```

---

### Step 4: Run the Database Schema

1. In Supabase Dashboard, go to **SQL Editor**
2. Click **"New query"**
3. Copy the entire contents of `supabase/schema.sql`
4. Paste it into the SQL Editor
5. Click **"Run"** (green button)

You should see: "Success. No rows returned"

---

### Step 4.1 (Existing DB only): Run Provider Migration

If you already ran an older schema, also run:

```
supabase/migrations/20250206_provider_scaffolding.sql
```

This adds provider tables and removes `twitter` from the platform enum (only if no twitter rows exist).

---

### Step 5: Seed Demo Data

Run this command in your terminal:

```bash
cd /Users/samueleskenasy/CreatorBridge
npx tsx scripts/seed-demo.ts
```

This will insert 1,000 mock influencers into your database.

---

### Step 6: Start the App

```bash
npm run dev
```

Then visit: http://localhost:3000/app/search

---

## ✅ Verification Checklist

- [ ] Supabase project created
- [ ] `.env.local` file created with all 3 keys
- [ ] Schema executed in SQL Editor
- [ ] Demo data seeded (1,000 influencers)
- [ ] App running on localhost:3000
- [ ] Search page shows influencer results

---

## 🔧 Troubleshooting

### "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY"
→ Make sure `.env.local` exists and has all keys

### "relation 'influencers' does not exist"
→ Run the schema.sql in Supabase SQL Editor first

### "Search failed" error
→ Check if influencers table has data: 
   Supabase → Table Editor → influencers → should see rows

### RLS policy errors
→ Make sure you're using the service_role key for seeding

---

## 🎉 Done!

Your CreatorBridge is now ready with:
- 1,000 demo influencers
- Search & filter functionality
- Beautiful UI matching your reference

Next: Configure authentication (Google OAuth) in Supabase → Authentication → Providers
