# Apply Audit System Migration to Supabase

## ⚡ Quick Start

### Option 1: Via Supabase Dashboard (Recommended)

1. **Go to your Supabase project dashboard**
   - URL: https://supabase.com/dashboard/project/YOUR_PROJECT_ID

2. **Navigate to SQL Editor**
   - Click "SQL Editor" in the left sidebar

3. **Create a new query**
   - Click "New Query"

4. **Copy the migration**
   - Open: `supabase/migrations/20260124_influencer_audit_system.sql`
   - Copy the **entire file contents** (all 650+ lines)

5. **Paste and Run**
   - Paste into the SQL Editor
   - Click "Run" (or press Cmd/Ctrl + Enter)

6. **Verify Success**
   - You should see: "Success. No rows returned"
   - Check that tables were created:

```sql
-- Run this to verify:
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('influencer_reels_metrics', 'influencer_audits');
```

Expected result: 2 rows showing both tables.

---

### Option 2: Via Supabase CLI

If you have Supabase CLI installed:

```bash
# Login to Supabase
supabase login

# Link your project
supabase link --project-ref YOUR_PROJECT_REF

# Push the migration
supabase db push
```

---

### Option 3: Via psql (Direct Database Connection)

If you have your database connection string:

```bash
psql "postgresql://postgres:[PASSWORD]@[HOST]:[PORT]/postgres" \
  -f supabase/migrations/20260124_influencer_audit_system.sql
```

---

## ✅ Verification Steps

After applying the migration, verify it worked:

### 1. Check Tables Exist

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name LIKE '%audit%' OR table_name LIKE '%reels%';
```

Should return:
- `influencer_reels_metrics`
- `influencer_audits`

### 2. Check New Columns on Influencers

```sql
SELECT column_name 
FROM information_schema.columns 
WHERE table_name = 'influencers' 
AND column_name LIKE 'reels_%';
```

Should return 12 columns starting with `reels_`.

### 3. Check Trigger Exists

```sql
SELECT trigger_name 
FROM information_schema.triggers 
WHERE trigger_name = 'trg_update_influencer_reels_summary';
```

Should return 1 row.

### 4. Check Function Exists

```sql
SELECT routine_name 
FROM information_schema.routines 
WHERE routine_name = 'calculate_reels_metrics_summary';
```

Should return 1 row.

---

## 🎯 What This Migration Does

1. **Extends `influencers` table** with 44 new columns:
   - 12 Reels performance metrics
   - 8 audit & quality scores
   - 5 collaboration readiness fields
   - 5 ROI metrics
   - 14 other audit-related fields

2. **Creates `influencer_reels_metrics` table**:
   - Stores individual Reels performance data
   - Last 12 Reels per influencer
   - Retention curves, velocity, discovery metrics

3. **Creates `influencer_audits` table**:
   - Comprehensive audit records
   - 10 structured JSONB sections
   - Workspace-scoped via RLS

4. **Adds helper function**:
   - `calculate_reels_metrics_summary()` - Calculates median views, engagement rates

5. **Adds auto-trigger**:
   - `update_influencer_reels_summary` - Auto-updates influencer summary on Reels insert

6. **Creates indexes**:
   - 10+ indexes for fast queries on audit fields

7. **Enables RLS**:
   - Workspace isolation for audits
   - Public read for Reels metrics

---

## 🚨 Troubleshooting

### Error: "relation already exists"
The migration has already been applied. You're good to go!

### Error: "permission denied"
Make sure you're using an admin/service role key, not the anon key.

### Error: "column already exists"
Some columns may have been added previously. You can skip those errors or modify the migration to use `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`.

---

## 📝 After Migration

Once the migration is applied, you can:

1. **Test the API endpoints**:
   ```bash
   # Get an influencer ID from your database
   curl http://localhost:3000/api/influencers/INFLUENCER_ID/audit
   ```

2. **Create a test audit**:
   ```bash
   curl -X POST http://localhost:3000/api/influencers/INFLUENCER_ID/audit \
     -H "Content-Type: application/json" \
     -d '{
       "overall_grade": "A",
       "go_no_go": "go",
       "decision_notes": "Test audit"
     }'
   ```

3. **View in the UI**:
   - Navigate to: `http://localhost:3000/app/report/INFLUENCER_ID`
   - Scroll to the "Influencer Audit" section
   - See the Audit Tab in action!

---

**Need help?** Check the full documentation in:
- `docs/AUDIT_SYSTEM.md` - Complete system guide
- `docs/PHASE_1_2_COMPLETE.md` - Deployment guide
- `docs/PHASE_3_COMPLETE.md` - API documentation
- `docs/PHASE_4_COMPLETE.md` - UI integration guide
