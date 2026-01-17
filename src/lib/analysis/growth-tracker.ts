/**
 * Growth Velocity Tracker
 * Tracks influencer follower growth over time to identify "Rising Stars"
 */

import { createServiceClient } from '@/lib/supabase/service-client';

export interface GrowthMetrics {
    influencerId: string;
    currentFollowers: number;
    followersChange30d: number;
    growthRate30d: number; // Percentage
    isRisingStar: boolean; // Growth rate > 10%
    recordedAt: string;
}

/**
 * Record current follower count in history
 */
export async function recordFollowerSnapshot(
    influencerId: string,
    followers: number,
    following?: number,
    postsCount?: number,
    engagementRate?: number
): Promise<void> {
    const supabase = createServiceClient();

    await supabase.from('follower_history').insert({
        influencer_id: influencerId,
        followers,
        following,
        posts_count: postsCount,
        engagement_rate: engagementRate,
        recorded_at: new Date().toISOString()
    });
}

/**
 * Calculate growth metrics for an influencer
 */
export async function calculateGrowthMetrics(influencerId: string): Promise<GrowthMetrics | null> {
    const supabase = createServiceClient();

    // Get current follower count
    const { data: influencer } = await supabase
        .from('influencers')
        .select('followers, last_follower_check_at')
        .eq('id', influencerId)
        .single();

    if (!influencer) {
        return null;
    }

    // Get follower count from 30 days ago
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const { data: historicalData } = await supabase
        .from('follower_history')
        .select('followers')
        .eq('influencer_id', influencerId)
        .lte('recorded_at', thirtyDaysAgo.toISOString())
        .order('recorded_at', { ascending: false })
        .limit(1)
        .single();

    const currentFollowers = influencer.followers;
    const previousFollowers = historicalData?.followers || currentFollowers;

    const followersChange30d = currentFollowers - previousFollowers;
    const growthRate30d = previousFollowers > 0
        ? (followersChange30d / previousFollowers) * 100
        : 0;

    const isRisingStar = growthRate30d >= 10;

    // Update influencer record with growth metrics
    await supabase
        .from('influencers')
        .update({
            follower_growth_30d: followersChange30d,
            follower_growth_rate: growthRate30d,
            last_follower_check_at: new Date().toISOString()
        })
        .eq('id', influencerId);

    return {
        influencerId,
        currentFollowers,
        followersChange30d,
        growthRate30d,
        isRisingStar,
        recordedAt: new Date().toISOString()
    };
}

/**
 * Get growth history for an influencer
 */
export async function getGrowthHistory(
    influencerId: string,
    days: number = 90
): Promise<Array<{
    date: string;
    followers: number;
    engagementRate?: number;
}>> {
    const supabase = createServiceClient();

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const { data } = await supabase
        .from('follower_history')
        .select('recorded_at, followers, engagement_rate')
        .eq('influencer_id', influencerId)
        .gte('recorded_at', startDate.toISOString())
        .order('recorded_at', { ascending: true });

    if (!data) return [];

    return data.map(record => ({
        date: record.recorded_at,
        followers: record.followers,
        engagementRate: record.engagement_rate || undefined
    }));
}

/**
 * Identify "Rising Stars" - influencers with >10% growth in 30 days
 */
export async function findRisingStars(options: {
    minFollowers?: number;
    maxFollowers?: number;
    minGrowthRate?: number;
    limit?: number;
}): Promise<Array<{
    id: string;
    username: string;
    platform: string;
    followers: number;
    growthRate: number;
    growthChange: number;
}>> {
    const supabase = createServiceClient();

    const {
        minFollowers = 10000,
        maxFollowers = 100000,
        minGrowthRate = 10,
        limit = 100
    } = options;

    const { data } = await supabase
        .from('influencers')
        .select('id, username, platform, followers, follower_growth_rate, follower_growth_30d')
        .gte('followers', minFollowers)
        .lte('followers', maxFollowers)
        .gte('follower_growth_rate', minGrowthRate)
        .not('follower_growth_rate', 'is', null)
        .order('follower_growth_rate', { ascending: false })
        .limit(limit);

    if (!data) return [];

    return data.map(influencer => ({
        id: influencer.id,
        username: influencer.username,
        platform: influencer.platform,
        followers: influencer.followers,
        growthRate: influencer.follower_growth_rate,
        growthChange: influencer.follower_growth_30d
    }));
}

/**
 * Check if growth tracking is needed (hasn't been checked in 7 days)
 */
export function needsGrowthTracking(lastChecked: string | null): boolean {
    if (!lastChecked) return true;

    const daysSinceCheck = (Date.now() - new Date(lastChecked).getTime()) / (1000 * 60 * 60 * 24);
    return daysSinceCheck > 7;
}

/**
 * Bulk record snapshots for multiple influencers
 */
export async function bulkRecordSnapshots(
    influencers: Array<{
        influencerId: string;
        followers: number;
        following?: number;
        postsCount?: number;
        engagementRate?: number;
    }>
): Promise<void> {
    const supabase = createServiceClient();

    const now = new Date().toISOString();

    await supabase.from('follower_history').insert(
        influencers.map(inf => ({
            influencer_id: inf.influencerId,
            followers: inf.followers,
            following: inf.following,
            posts_count: inf.postsCount,
            engagement_rate: inf.engagementRate,
            recorded_at: now
        }))
    );
}
