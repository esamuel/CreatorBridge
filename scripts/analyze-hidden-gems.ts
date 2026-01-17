/**
 * Script to analyze and populate data for Hidden Gem candidates
 * Run with: npx tsx scripts/analyze-hidden-gems.ts
 */

import { createClient } from '@supabase/supabase-js';
import { analyzeBioCommercialActivity } from '@/lib/analysis/commercial-detector';
import { recordFollowerSnapshot } from '@/lib/analysis/growth-tracker';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function analyzeHiddenGems() {
    console.log('🔍 Finding Hidden Gem candidates...\n');

    // Find influencers that match Hidden Gem criteria
    const { data: candidates, error } = await supabase
        .from('influencers')
        .select('id, username, platform, followers, following, posts_count, engagement_rate, bio')
        .gte('followers', 10000)
        .lte('followers', 100000)
        .gte('engagement_rate', 3.0)
        .order('engagement_rate', { ascending: false })
        .limit(195);

    if (error) {
        console.error('❌ Error fetching candidates:', error);
        return;
    }

    if (!candidates || candidates.length === 0) {
        console.log('❌ No Hidden Gem candidates found');
        return;
    }

    console.log(`✅ Found ${candidates.length} Hidden Gem candidates\n`);
    console.log('📊 Starting analysis...\n');

    let analyzed = 0;
    let errors = 0;

    for (const influencer of candidates) {
        try {
            console.log(`Analyzing ${analyzed + 1}/${candidates.length}: @${influencer.username}...`);

            // 1. Record follower snapshot for growth tracking
            await recordFollowerSnapshot(
                influencer.id,
                influencer.followers,
                influencer.following,
                influencer.posts_count,
                influencer.engagement_rate
            );

            // 2. Analyze bio for commercial activity
            if (influencer.bio) {
                await analyzeBioCommercialActivity(influencer.id, influencer.bio);
            } else {
                // No bio = no commercial links
                await supabase
                    .from('influencers')
                    .update({
                        has_commercial_links: false,
                        commercial_analysis_at: new Date().toISOString()
                    })
                    .eq('id', influencer.id);
            }

            analyzed++;

            // Rate limiting - wait 100ms between requests to avoid overwhelming the API
            await new Promise(resolve => setTimeout(resolve, 100));

        } catch (error) {
            console.error(`  ❌ Error analyzing @${influencer.username}:`, error);
            errors++;
        }
    }

    console.log('\n✅ Analysis complete!');
    console.log(`   Successfully analyzed: ${analyzed}`);
    console.log(`   Errors: ${errors}`);

    // Show summary
    console.log('\n📊 Summary of analyzed influencers:');

    const { data: summary } = await supabase
        .from('influencers')
        .select('has_commercial_links')
        .gte('followers', 10000)
        .lte('followers', 100000)
        .gte('engagement_rate', 3.0)
        .not('has_commercial_links', 'is', null);

    if (summary) {
        const withLinks = summary.filter(i => i.has_commercial_links).length;
        const withoutLinks = summary.filter(i => !i.has_commercial_links).length;

        console.log(`   With commercial links: ${withLinks}`);
        console.log(`   Without commercial links (True Hidden Gems): ${withoutLinks}`);
    }

    console.log('\n💎 True Hidden Gems (no commercial links):');

    const { data: trueGems } = await supabase
        .from('influencers')
        .select('id, username, followers, engagement_rate')
        .gte('followers', 10000)
        .lte('followers', 100000)
        .gte('engagement_rate', 3.0)
        .eq('has_commercial_links', false)
        .order('engagement_rate', { ascending: false })
        .limit(10);

    if (trueGems) {
        trueGems.forEach((gem, i) => {
            console.log(`   ${i + 1}. @${gem.username} - ${gem.followers.toLocaleString()} followers, ${gem.engagement_rate}% engagement`);
        });
    }
}

analyzeHiddenGems().catch(console.error);
