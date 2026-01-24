// Quick script to get an influencer ID for testing
// Run with: node scripts/get-test-influencer.js

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function getTestInfluencer() {
    try {
        console.log('🔍 Fetching a test influencer from database...\n');

        const { data, error } = await supabase
            .from('influencers')
            .select('id, username, full_name, platform, followers')
            .limit(1)
            .single();

        if (error) {
            console.error('❌ Error:', error.message);
            return;
        }

        if (!data) {
            console.log('⚠️  No influencers found in database.');
            console.log('💡 You may need to seed the database first with: npm run seed:demo');
            return;
        }

        console.log('✅ Found test influencer:\n');
        console.log(`   ID:        ${data.id}`);
        console.log(`   Username:  @${data.username}`);
        console.log(`   Name:      ${data.full_name || 'N/A'}`);
        console.log(`   Platform:  ${data.platform}`);
        console.log(`   Followers: ${data.followers.toLocaleString()}`);
        console.log('\n📋 Use this ID for testing:\n');
        console.log(`   Report URL: http://localhost:3000/app/report/${data.id}`);
        console.log(`\n🧪 Test audit creation:\n`);
        console.log(`   curl -X POST http://localhost:3000/api/influencers/${data.id}/audit \\`);
        console.log(`     -H "Content-Type: application/json" \\`);
        console.log(`     -d '{`);
        console.log(`       "overall_grade": "A",`);
        console.log(`       "go_no_go": "go",`);
        console.log(`       "decision_notes": "Excellent fit for wellness brand",`);
        console.log(`       "risk_flags": []`);
        console.log(`     }'`);
        console.log(`\n🎬 Test Reels import:\n`);
        console.log(`   curl -X POST http://localhost:3000/api/influencers/${data.id}/reels-metrics \\`);
        console.log(`     -H "Content-Type: application/json" \\`);
        console.log(`     -d '{`);
        console.log(`       "reels": [{`);
        console.log(`         "reel_external_id": "test123",`);
        console.log(`         "views": 12500,`);
        console.log(`         "likes": 850,`);
        console.log(`         "comments": 42,`);
        console.log(`         "shares": 215,`);
        console.log(`         "saves": 180,`);
        console.log(`         "retention_data": {"25": 45, "50": 22, "100": 8},`);
        console.log(`         "posted_at": "2026-01-20T10:00:00Z"`);
        console.log(`       }]`);
        console.log(`     }'`);

    } catch (err) {
        console.error('❌ Unexpected error:', err);
    }
}

getTestInfluencer();
