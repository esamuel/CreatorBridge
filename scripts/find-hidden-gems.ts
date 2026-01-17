/**
 * Script to find potential Hidden Gem influencers
 * Run with: tsx scripts/find-hidden-gems.ts
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function findHiddenGems() {
    console.log('🔍 Searching for potential Hidden Gem influencers...\n');

    const { data: influencers, error } = await supabase
        .from('influencers')
        .select('id, username, platform, followers, engagement_rate, bio')
        .gte('followers', 10000)
        .lte('followers', 100000)
        .gte('engagement_rate', 3.0)
        .order('engagement_rate', { ascending: false })
        .limit(10);

    if (error) {
        console.error('Error:', error);
        return;
    }

    if (!influencers || influencers.length === 0) {
        console.log('❌ No influencers found matching Hidden Gem criteria');
        console.log('\nCriteria:');
        console.log('- Followers: 10,000 - 100,000');
        console.log('- Engagement Rate: ≥ 3.0%');
        return;
    }

    console.log(`✅ Found ${influencers.length} potential Hidden Gems:\n`);

    influencers.forEach((inf, i) => {
        console.log(`${i + 1}. @${inf.username}`);
        console.log(`   ID: ${inf.id}`);
        console.log(`   Platform: ${inf.platform}`);
        console.log(`   Followers: ${inf.followers.toLocaleString()}`);
        console.log(`   Engagement: ${inf.engagement_rate}%`);
        console.log(`   Bio: ${inf.bio?.substring(0, 60)}...`);
        console.log('');
    });

    console.log('\n💡 To test analysis on one of these, copy the ID and run:');
    console.log('curl -X POST http://localhost:3000/api/analysis/hidden-gem \\');
    console.log('  -H "Content-Type: application/json" \\');
    console.log(`  -d '{"influencerId":"PASTE_ID_HERE"}' | jq .`);
}

findHiddenGems();
