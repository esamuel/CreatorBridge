/**
 * API Route: Analyze influencer for "Hidden Gem" status
 * POST /api/analysis/hidden-gem
 * 
 * Runs all Phase 1 analyses:
 * - Sentiment analysis
 * - Commercial activity detection
 * - Growth velocity tracking
 */

import { NextRequest, NextResponse } from 'next/server';
import { analyzeCommentSentiment } from '@/lib/analysis/sentiment-analyzer';
import { analyzeBioCommercialActivity } from '@/lib/analysis/commercial-detector';
import { calculateGrowthMetrics, recordFollowerSnapshot } from '@/lib/analysis/growth-tracker';
import { createServiceClient } from '@/lib/supabase/service-client';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { influencerId } = body;

        if (!influencerId) {
            return NextResponse.json(
                { error: 'influencerId is required' },
                { status: 400 }
            );
        }

        const supabase = createServiceClient();

        // Get influencer data
        const { data: influencer, error: fetchError } = await supabase
            .from('influencers')
            .select('*')
            .eq('id', influencerId)
            .single();

        if (fetchError || !influencer) {
            return NextResponse.json(
                { error: 'Influencer not found' },
                { status: 404 }
            );
        }

        // Record current follower snapshot
        await recordFollowerSnapshot(
            influencerId,
            influencer.followers,
            influencer.following,
            influencer.posts_count,
            influencer.engagement_rate
        );

        // Calculate growth metrics
        const growthMetrics = await calculateGrowthMetrics(influencerId);

        // Analyze bio for commercial activity
        const commercialAnalysis = await analyzeBioCommercialActivity(
            influencerId,
            influencer.bio || ''
        );

        // Note: Sentiment analysis requires comments data
        // This would typically come from the platform APIs
        // For now, we'll skip if no comments are provided
        let sentimentResult = null;
        if (body.comments && Array.isArray(body.comments)) {
            sentimentResult = await analyzeCommentSentiment(
                influencerId,
                body.comments.map((c: any) => ({
                    text: c.text || c,
                    postId: c.postId,
                    platform: influencer.platform
                }))
            );
        }

        // Determine if this is a "Hidden Gem"
        const isHiddenGem =
            influencer.followers >= 10000 &&
            influencer.followers <= 100000 &&
            (influencer.engagement_rate || 0) >= 3.0 &&
            !commercialAnalysis.hasCommercialLinks &&
            (growthMetrics?.growthRate30d || 0) >= 10;

        return NextResponse.json({
            success: true,
            influencerId,
            isHiddenGem,
            metrics: {
                followers: influencer.followers,
                engagementRate: influencer.engagement_rate,
                growth: growthMetrics,
                commercial: {
                    hasCommercialLinks: commercialAnalysis.hasCommercialLinks,
                    activityCount: commercialAnalysis.activities.length
                },
                sentiment: sentimentResult
                    ? {
                        score: sentimentResult.sentimentScore,
                        buyingIntentCount: sentimentResult.buyingIntentCount
                    }
                    : null
            },
            analyzedAt: new Date().toISOString()
        });
    } catch (error) {
        console.error('Hidden gem analysis error:', error);
        return NextResponse.json(
            { error: 'Failed to analyze influencer', details: error instanceof Error ? error.message : 'Unknown error' },
            { status: 500 }
        );
    }
}
