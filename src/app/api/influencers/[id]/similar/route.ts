import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

// GET /api/influencers/[id]/similar - find similar influencers
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const supabase = createSupabaseAdminClient();
        const { id: influencerId } = await params;

        // Get the source influencer
        const { data: sourceInfluencer, error: sourceError } = await supabase
            .from("influencers")
            .select("*")
            .eq("id", influencerId)
            .single();

        if (sourceError || !sourceInfluencer) {
            return NextResponse.json(
                { error: "Influencer not found" },
                { status: 404 }
            );
        }

        // Build similarity query based on:
        // 1. Same platform
        // 2. Similar follower count (±50%)
        // 3. Similar niches
        // 4. Similar engagement rate

        const followerMin = Math.floor(sourceInfluencer.followers * 0.5);
        const followerMax = Math.ceil(sourceInfluencer.followers * 1.5);

        let query = supabase
            .from("influencers")
            .select("*")
            .eq("platform", sourceInfluencer.platform)
            .neq("id", influencerId) // Exclude the source influencer
            .gte("followers", followerMin)
            .lte("followers", followerMax);

        // Filter by similar country if available
        if (sourceInfluencer.country_code) {
            query = query.eq("country_code", sourceInfluencer.country_code);
        }

        // Order by engagement rate similarity and limit results
        query = query.order("engagement_rate", { ascending: false }).limit(12);

        const { data: similarInfluencers, error } = await query;

        if (error) {
            console.error("Similar influencers query error:", error);
            return NextResponse.json(
                { error: "Failed to find similar influencers" },
                { status: 500 }
            );
        }

        return NextResponse.json({
            data: similarInfluencers || [],
            source: {
                id: sourceInfluencer.id,
                username: sourceInfluencer.username,
                followers: sourceInfluencer.followers,
                niches: sourceInfluencer.niches,
            },
        });
    } catch (err) {
        console.error("Similar influencers API error:", err);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
