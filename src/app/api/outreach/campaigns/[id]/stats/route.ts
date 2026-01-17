import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

// GET /api/outreach/campaigns/[id]/stats - Get campaign statistics
export async function GET(
    request: NextRequest,
    props: { params: Promise<{ id: string }> }
) {
    const params = await props.params;
    try {
        const supabase = createSupabaseAdminClient();
        const campaignId = params.id;

        // Get campaign influencers with full data
        const { data: influencers, error } = await supabase
            .from("campaign_influencers")
            .select(`
                *,
                influencer:influencers (
                    id,
                    username,
                    followers,
                    engagement_rate,
                    avg_likes,
                    avg_comments
                )
            `)
            .eq("campaign_id", campaignId);

        if (error) {
            console.error("Campaign stats fetch error:", error);
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        // Calculate statistics
        const totalInfluencers = influencers?.length || 0;
        const totalReach = influencers?.reduce((sum, inf) => sum + (inf.influencer?.followers || 0), 0) || 0;

        const avgEngagementRate = totalInfluencers > 0
            ? influencers.reduce((sum, inf) => sum + (inf.influencer?.engagement_rate || 0), 0) / totalInfluencers
            : 0;

        // Status breakdown
        const statusBreakdown = influencers?.reduce((acc, inf) => {
            const status = inf.email_status || 'not_contacted';
            acc[status] = (acc[status] || 0) + 1;
            return acc;
        }, {} as Record<string, number>) || {};

        // Calculate EMV (Earned Media Value)
        // Formula: Average engagements per post × $0.01 per engagement
        const totalEMV = influencers?.reduce((sum, inf) => {
            const avgEngagements = (inf.influencer?.avg_likes || 0) + (inf.influencer?.avg_comments || 0);
            return sum + (avgEngagements * 0.01);
        }, 0) || 0;

        // Response rate
        const sent = statusBreakdown.sent || 0;
        const opened = statusBreakdown.opened || 0;
        const replied = statusBreakdown.replied || 0;
        const totalSent = sent + opened + replied;
        const responseRate = totalSent > 0 ? (replied / totalSent) * 100 : 0;
        const openRate = totalSent > 0 ? ((opened + replied) / totalSent) * 100 : 0;

        const stats = {
            totalInfluencers,
            totalReach,
            avgEngagementRate,
            totalEMV,
            responseRate,
            openRate,
            statusBreakdown,
            budget: totalInfluencers * 100, // Example: $100 per influencer
            spend: totalSent * 100, // Example: $100 per sent email
        };

        return NextResponse.json({ data: stats });
    } catch (err) {
        console.error("Campaign stats API error:", err);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
