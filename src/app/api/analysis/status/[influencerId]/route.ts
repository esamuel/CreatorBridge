/**
 * API Route: Get influencer analysis status
 * GET /api/analysis/status/[influencerId]
 * 
 * Returns current analysis status and metrics
 */

import { NextRequest, NextResponse } from 'next/server';
import { getInfluencerSentiment } from '@/lib/analysis/sentiment-analyzer';
import { getCommercialActivityStatus } from '@/lib/analysis/commercial-detector';
import { createServiceClient } from '@/lib/supabase/service-client';

type Params = Promise<{ influencerId: string }>;

export async function GET(
    request: NextRequest,
    { params }: { params: Params }
) {
    try {
        const { influencerId } = await params;

        const supabase = createServiceClient();

        // Get influencer data
        const { data: influencer, error } = await supabase
            .from('influencers')
            .select('*')
            .eq('id', influencerId)
            .single();

        if (error || !influencer) {
            return NextResponse.json(
                { error: 'Influencer not found' },
                { status: 404 }
            );
        }

        // Get sentiment analysis status
        const sentiment = await getInfluencerSentiment(influencerId);

        // Get commercial activity status
        const commercial = await getCommercialActivityStatus(influencerId);

        // Calculate if this is a Hidden Gem
        const isHiddenGem =
            influencer.followers >= 10000 &&
            influencer.followers <= 100000 &&
            (influencer.engagement_rate || 0) >= 3.0 &&
            !commercial.hasCommercialLinks &&
            (influencer.follower_growth_rate || 0) >= 10;

        return NextResponse.json({
            influencerId,
            username: influencer.username,
            platform: influencer.platform,
            isHiddenGem,
            metrics: {
                followers: influencer.followers,
                engagementRate: influencer.engagement_rate,
                growthRate: influencer.follower_growth_rate,
                growthChange: influencer.follower_growth_30d,
                sentimentScore: sentiment.score,
                hasCommercialLinks: commercial.hasCommercialLinks
            },
            analysis: {
                sentiment: {
                    ...sentiment,
                    needsUpdate: !sentiment.lastAnalyzed ||
                        (Date.now() - new Date(sentiment.lastAnalyzed).getTime()) / (1000 * 60 * 60 * 24) > 7
                },
                commercial: {
                    ...commercial,
                    needsUpdate: !commercial.lastAnalyzed ||
                        (Date.now() - new Date(commercial.lastAnalyzed).getTime()) / (1000 * 60 * 60 * 24) > 30
                },
                growth: {
                    lastChecked: influencer.last_follower_check_at,
                    needsUpdate: !influencer.last_follower_check_at ||
                        (Date.now() - new Date(influencer.last_follower_check_at).getTime()) / (1000 * 60 * 60 * 24) > 7
                }
            }
        });
    } catch (error) {
        console.error('Analysis status error:', error);
        return NextResponse.json(
            { error: 'Failed to get analysis status', details: error instanceof Error ? error.message : 'Unknown error' },
            { status: 500 }
        );
    }
}
