import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { getProviderAdapter } from "@/lib/providers/registry";
// import { upsertProviderInfluencers } from "@/lib/providers/upsert"; // TODO: Create this file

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
            .neq("data_source", "seed") // Exclude mock/seed data
            .gte("followers", followerMin)
            .lte("followers", followerMax);

        // Filter by similar country if available
        if (sourceInfluencer.country_code) {
            query = query.eq("country_code", sourceInfluencer.country_code);
        }

        // Order by engagement rate similarity and limit results
        query = query.order("engagement_rate", { ascending: false }).limit(12);

        const { data: dbInfluencers, error } = await query;

        if (error) {
            console.error("Similar influencers query error:", error);
            return NextResponse.json(
                { error: "Failed to find similar influencers" },
                { status: 500 }
            );
        }

        let similarInfluencers = dbInfluencers || [];

        // If we don't have enough similar influencers in DB, search Instagram
        if (similarInfluencers.length < 6 && sourceInfluencer.platform === "instagram") {
            try {
                console.log(`Only found ${similarInfluencers.length} similar influencers in DB, searching Instagram...`);

                const adapter = getProviderAdapter("instagram");

                // Search by niche if available
                let searchQuery = "";
                if (sourceInfluencer.niches && sourceInfluencer.niches.length > 0) {
                    // Use the first niche as hashtag search
                    searchQuery = `#${sourceInfluencer.niches[0]}`;
                } else if (sourceInfluencer.bio) {
                    // Extract first meaningful word from bio
                    const words = sourceInfluencer.bio.split(/\s+/).filter(w => w.length > 4);
                    if (words.length > 0) {
                        searchQuery = words[0];
                    }
                }

                if (searchQuery) {
                    console.log(`Searching Instagram for: ${searchQuery}`);
                    const remoteResults = await adapter.searchInstagram(searchQuery, 20);

                    // Filter remote results by follower range
                    const filteredRemote = remoteResults.filter(inf =>
                        inf.followers >= followerMin &&
                        inf.followers <= followerMax &&
                        inf.username !== sourceInfluencer.username
                    );

                    if (filteredRemote.length > 0) {
                        console.log(`Found ${filteredRemote.length} matching influencers on Instagram`);

                        // TODO: Implement upsertProviderInfluencers
                        // Upsert to database
                        // const upserted = await upsertProviderInfluencers(
                        //     supabase,
                        //     filteredRemote,
                        //     "instagram"
                        // );

                        // // Add to results (avoiding duplicates)
                        // const existingIds = new Set(similarInfluencers.map(i => i.id));
                        // const newInfluencers = upserted.filter(i => !existingIds.has(i.id));
                        // similarInfluencers = [...similarInfluencers, ...newInfluencers].slice(0, 12);
                    }
                }
            } catch (remoteError) {
                console.error("Error searching Instagram for similar influencers:", remoteError);
                // Continue with DB results only
            }
        }

        return NextResponse.json({
            data: similarInfluencers,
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
