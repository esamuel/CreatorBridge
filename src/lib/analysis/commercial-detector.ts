/**
 * Commercial Activity Detector
 * Identifies influencers who already have monetization in place
 * Used to find "Hidden Gems" - influencers without existing commercial partnerships
 */

import { getGeminiClient } from '@/lib/ai/gemini-client';
import { createServiceClient } from '@/lib/supabase/service-client';

export interface CommercialAnalysisResult {
    influencerId: string;
    hasCommercialLinks: boolean;
    activities: Array<{
        type: 'link_in_bio' | 'sponsored_post' | 'affiliate_link' | 'shop_link' | 'paid_partnership';
        evidence: string;
        detectedIn: 'bio' | 'post' | 'story';
    }>;
    analyzedAt: string;
}

/**
 * Analyze influencer's bio for commercial activity
 */
export async function analyzeBioCommercialActivity(
    influencerId: string,
    bio: string
): Promise<CommercialAnalysisResult> {
    const gemini = getGeminiClient();
    const supabase = createServiceClient();

    // First, do quick pattern matching for obvious indicators
    const quickPatterns = {
        link_in_bio: /link in bio|linkinbio|shop (my|the) link|tap (the )?link/i,
        shop_link: /shop now|shop (my|the)|shopmy|my shop/i,
        affiliate_link: /affiliate|#ad|#sponsored|#gifted/i
    };

    const quickDetection: CommercialAnalysisResult['activities'] = [];

    for (const [type, pattern] of Object.entries(quickPatterns)) {
        const match = bio.match(pattern);
        if (match) {
            quickDetection.push({
                type: type as any,
                evidence: match[0],
                detectedIn: 'bio'
            });
        }
    }

    // If quick detection found something obvious, skip AI analysis
    if (quickDetection.length > 0) {
        const result: CommercialAnalysisResult = {
            influencerId,
            hasCommercialLinks: true,
            activities: quickDetection,
            analyzedAt: new Date().toISOString()
        };

        // Store results
        await storeCommercialAnalysis(result);
        return result;
    }

    // Use AI for more nuanced detection
    const aiResult = await gemini.detectCommercialActivity(bio);

    const result: CommercialAnalysisResult = {
        influencerId,
        hasCommercialLinks: aiResult.hasCommercialLinks,
        activities: aiResult.activities.map(a => ({
            ...a,
            detectedIn: 'bio' as const
        })),
        analyzedAt: new Date().toISOString()
    };

    // Store results
    await storeCommercialAnalysis(result);

    return result;
}

/**
 * Analyze influencer's recent posts for sponsored content
 */
export async function analyzePostsCommercialActivity(
    influencerId: string,
    posts: Array<{ caption: string; hashtags: string[] }>
): Promise<CommercialAnalysisResult> {
    const supabase = createServiceClient();

    const sponsoredIndicators = [
        '#ad', '#sponsored', '#gifted', '#partner', '#paidpartnership',
        'paid partnership', 'sponsored by', 'in partnership with'
    ];

    const activities: CommercialAnalysisResult['activities'] = [];

    for (const post of posts) {
        const fullText = `${post.caption} ${post.hashtags.join(' ')}`.toLowerCase();

        for (const indicator of sponsoredIndicators) {
            if (fullText.includes(indicator.toLowerCase())) {
                activities.push({
                    type: 'sponsored_post',
                    evidence: indicator,
                    detectedIn: 'post'
                });
                break; // Only count each post once
            }
        }
    }

    const result: CommercialAnalysisResult = {
        influencerId,
        hasCommercialLinks: activities.length > 0,
        activities,
        analyzedAt: new Date().toISOString()
    };

    // Store results
    await storeCommercialAnalysis(result);

    return result;
}

/**
 * Get commercial activity status from database
 */
export async function getCommercialActivityStatus(influencerId: string): Promise<{
    hasCommercialLinks: boolean;
    lastAnalyzed: string | null;
    activityCount: number;
}> {
    const supabase = createServiceClient();

    const { data: influencer } = await supabase
        .from('influencers')
        .select('has_commercial_links, commercial_analysis_at')
        .eq('id', influencerId)
        .single();

    const { data: activities, count } = await supabase
        .from('commercial_activity')
        .select('*', { count: 'exact' })
        .eq('influencer_id', influencerId);

    return {
        hasCommercialLinks: influencer?.has_commercial_links || false,
        lastAnalyzed: influencer?.commercial_analysis_at || null,
        activityCount: count || 0
    };
}

/**
 * Store commercial analysis results in database
 */
async function storeCommercialAnalysis(result: CommercialAnalysisResult): Promise<void> {
    const supabase = createServiceClient();

    // Update influencer record
    await supabase
        .from('influencers')
        .update({
            has_commercial_links: result.hasCommercialLinks,
            commercial_analysis_at: result.analyzedAt
        })
        .eq('id', result.influencerId);

    // Store individual activities
    if (result.activities.length > 0) {
        await supabase
            .from('commercial_activity')
            .insert(
                result.activities.map(a => ({
                    influencer_id: result.influencerId,
                    activity_type: a.type,
                    detected_in: a.detectedIn,
                    evidence: a.evidence
                }))
            );
    }
}

/**
 * Check if commercial analysis is needed (hasn't been run in 30 days)
 */
export function needsCommercialAnalysis(lastAnalyzed: string | null): boolean {
    if (!lastAnalyzed) return true;

    const daysSinceAnalysis = (Date.now() - new Date(lastAnalyzed).getTime()) / (1000 * 60 * 60 * 24);
    return daysSinceAnalysis > 30;
}
