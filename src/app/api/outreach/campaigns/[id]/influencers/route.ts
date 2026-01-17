import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

// GET /api/outreach/campaigns/[id]/influencers - Get influencers in campaign
export async function GET(
    request: NextRequest,
    props: { params: Promise<{ id: string }> }
) {
    const params = await props.params;
    try {
        const supabase = createSupabaseAdminClient();
        const campaignId = params.id;

        const { data: campaignInfluencers, error } = await supabase
            .from("campaign_influencers")
            .select(`
        *,
        influencer:influencers(*)
      `)
            .eq("campaign_id", campaignId)
            .order("created_at", { ascending: false });

        if (error) {
            console.error("Campaign influencers fetch error:", error);
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json({ data: campaignInfluencers || [] });
    } catch (err) {
        console.error("Campaign influencers API error:", err);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

// POST /api/outreach/campaigns/[id]/influencers - Add influencers to campaign
export async function POST(
    request: NextRequest,
    props: { params: Promise<{ id: string }> }
) {
    const params = await props.params;
    try {
        const supabase = createSupabaseAdminClient();
        const campaignId = params.id;
        const body = await request.json();

        if (!body.influencer_ids || !Array.isArray(body.influencer_ids)) {
            return NextResponse.json(
                { error: "influencer_ids array is required" },
                { status: 400 }
            );
        }

        // Insert campaign influencers
        const records = body.influencer_ids.map((influencerId: string) => ({
            campaign_id: campaignId,
            influencer_id: influencerId,
            email_status: "not_contacted",
        }));

        const { data, error } = await supabase
            .from("campaign_influencers")
            .insert(records)
            .select();

        if (error) {
            console.error("Add influencers error:", error);
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json({ data }, { status: 201 });
    } catch (err) {
        console.error("Campaign influencers API error:", err);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
