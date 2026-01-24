import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

// GET /api/influencers/[id]/reels-metrics
// Retrieve Reels performance data for an influencer
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const supabase = await createSupabaseServerClient();
        const { id: influencerId } = await params;

        // Get query params
        const { searchParams } = new URL(request.url);
        const limit = parseInt(searchParams.get("limit") || "12");
        const sort = searchParams.get("sort") || "recent"; // 'recent' | 'views'

        // Fetch Reels metrics
        let query = supabase
            .from("influencer_reels_metrics")
            .select("*")
            .eq("influencer_id", influencerId)
            .limit(limit);

        // Apply sorting
        if (sort === "views") {
            query = query.order("views", { ascending: false });
        } else {
            query = query.order("posted_at", { ascending: false });
        }

        const { data: reels, error } = await query;

        if (error) {
            console.error("Error fetching Reels metrics:", error);
            return NextResponse.json(
                { success: false, error: error.message },
                { status: 500 }
            );
        }

        // Calculate summary statistics
        const summary = calculateReelsSummary(reels || []);

        return NextResponse.json({
            success: true,
            data: {
                reels: reels || [],
                count: reels?.length || 0,
                summary,
            },
        });
    } catch (error) {
        console.error("Error in GET /api/influencers/[id]/reels-metrics:", error);
        return NextResponse.json(
            { success: false, error: "Internal server error" },
            { status: 500 }
        );
    }
}

// POST /api/influencers/[id]/reels-metrics
// Import Reels data for an influencer (bulk import)
export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const supabase = await createSupabaseServerClient();
        const { id: influencerId } = await params;
        const body = await request.json();

        const { reels } = body;

        if (!Array.isArray(reels) || reels.length === 0) {
            return NextResponse.json(
                { success: false, error: "Reels array is required" },
                { status: 400 }
            );
        }

        // Validate influencer exists
        const { data: influencer, error: influencerError } = await supabase
            .from("influencers")
            .select("id, followers")
            .eq("id", influencerId)
            .single();

        if (influencerError || !influencer) {
            return NextResponse.json(
                { success: false, error: "Influencer not found" },
                { status: 404 }
            );
        }

        // Prepare Reels data for insertion
        const reelsData = reels.map((reel: any) => ({
            influencer_id: influencerId,
            reel_url: reel.reel_url || null,
            reel_external_id: reel.reel_external_id || null,
            reel_title: reel.reel_title || null,
            views: reel.views || 0,
            reach: reel.reach || 0,
            likes: reel.likes || 0,
            comments: reel.comments || 0,
            shares: reel.shares || 0,
            saves: reel.saves || 0,
            watch_time_seconds: reel.watch_time_seconds || 0,
            avg_watch_percentage: reel.avg_watch_percentage || 0,
            retention_data: reel.retention_data || {},
            profile_visits: reel.profile_visits || 0,
            link_clicks: reel.link_clicks || 0,
            non_follower_reach: reel.non_follower_reach || 0,
            views_24h: reel.views_24h || 0,
            views_48h: reel.views_48h || 0,
            duration_seconds: reel.duration_seconds || 0,
            content_type: reel.content_type || null,
            hook_quality_score: reel.hook_quality_score || null,
            posted_at: reel.posted_at || null,
        }));

        // Insert Reels (upsert to handle duplicates)
        const { data: insertedReels, error: insertError } = await supabase
            .from("influencer_reels_metrics")
            .upsert(reelsData, {
                onConflict: "influencer_id,reel_external_id",
                ignoreDuplicates: false,
            })
            .select();

        if (insertError) {
            console.error("Error inserting Reels metrics:", insertError);
            return NextResponse.json(
                { success: false, error: insertError.message },
                { status: 500 }
            );
        }

        // Fetch updated influencer summary (trigger should have updated it)
        const { data: updatedInfluencer } = await supabase
            .from("influencers")
            .select(
                "reels_median_views, reels_views_to_followers_ratio, reels_engagement_rate"
            )
            .eq("id", influencerId)
            .single();

        // Calculate summary from inserted Reels
        const summary = calculateReelsSummary(insertedReels || []);

        return NextResponse.json({
            success: true,
            data: {
                imported: insertedReels?.length || 0,
                summary: {
                    ...summary,
                    influencer_summary: updatedInfluencer,
                },
            },
        });
    } catch (error) {
        console.error("Error in POST /api/influencers/[id]/reels-metrics:", error);
        return NextResponse.json(
            { success: false, error: "Internal server error" },
            { status: 500 }
        );
    }
}

// Helper function to calculate Reels summary statistics
function calculateReelsSummary(reels: any[]) {
    if (reels.length === 0) {
        return {
            median_views: 0,
            avg_engagement_rate: 0,
            avg_save_rate: 0,
            avg_share_rate: 0,
            avg_comment_rate: 0,
            total_reels: 0,
        };
    }

    // Calculate median views
    const sortedViews = reels.map((r) => r.views).sort((a, b) => a - b);
    const median_views =
        sortedViews.length % 2 === 0
            ? (sortedViews[sortedViews.length / 2 - 1] +
                sortedViews[sortedViews.length / 2]) /
            2
            : sortedViews[Math.floor(sortedViews.length / 2)];

    // Calculate average rates
    const rates = reels
        .filter((r) => r.views > 0)
        .map((r) => {
            const totalEngagements = r.likes + r.comments + r.shares + r.saves;
            return {
                engagement_rate: (totalEngagements / r.views) * 100,
                save_rate: (r.saves / r.views) * 100,
                share_rate: (r.shares / r.views) * 100,
                comment_rate: (r.comments / r.views) * 100,
            };
        });

    const avg_engagement_rate =
        rates.reduce((sum, r) => sum + r.engagement_rate, 0) / rates.length || 0;
    const avg_save_rate =
        rates.reduce((sum, r) => sum + r.save_rate, 0) / rates.length || 0;
    const avg_share_rate =
        rates.reduce((sum, r) => sum + r.share_rate, 0) / rates.length || 0;
    const avg_comment_rate =
        rates.reduce((sum, r) => sum + r.comment_rate, 0) / rates.length || 0;

    return {
        median_views: Math.round(median_views),
        avg_engagement_rate: parseFloat(avg_engagement_rate.toFixed(2)),
        avg_save_rate: parseFloat(avg_save_rate.toFixed(2)),
        avg_share_rate: parseFloat(avg_share_rate.toFixed(2)),
        avg_comment_rate: parseFloat(avg_comment_rate.toFixed(2)),
        total_reels: reels.length,
    };
}
