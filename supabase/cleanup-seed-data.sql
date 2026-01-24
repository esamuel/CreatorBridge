-- Clean up all mock/seed data from the database
-- Run this in Supabase SQL Editor to remove all demo profiles

-- 1. Delete all influencers with data_source = 'seed'
DELETE FROM influencers WHERE data_source = 'seed';

-- 2. Verify deletion
SELECT 
  data_source,
  COUNT(*) as count
FROM influencers
GROUP BY data_source;

-- You should now only see real data sources like:
-- 'instagram_graph', 'rapidapi_instagram', 'tiktok', 'youtube'

-- Success message
DO $$
BEGIN
  RAISE NOTICE '✅ All mock/seed data has been deleted!';
  RAISE NOTICE '📊 Only real influencer data remains in the database.';
END $$;
