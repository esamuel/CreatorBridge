import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

// PATCH /api/outreach/campaigns/[id]/influencers/[influencerId] - Update campaign influencer
export async function PATCH(
    request: NextRequest,
    props: { params: Promise<{ id: string; influencerId: string }> }
) {
    const params = await props.params;
    try {
        const supabase = createSupabaseAdminClient();
        const { id: campaignId, influencerId } = params;
        const body = await request.json();

        const updateData: any = {
            updated_at: new Date().toISOString(),
        };

        if (body.email_subject !== undefined) updateData.email_subject = body.email_subject;
        if (body.email_body !== undefined) updateData.email_body = body.email_body;
        if (body.email_status !== undefined) updateData.email_status = body.email_status;
        if (body.sent_at !== undefined) updateData.sent_at = body.sent_at;

        const { data, error } = await supabase
            .from("campaign_influencers")
            .update(updateData)
            .eq("id", influencerId)
            .eq("campaign_id", campaignId)
            .select()
            .single();

        if (error) {
            console.error("Update campaign influencer error:", error);
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json({ data });
    } catch (err) {
        console.error("Campaign influencer API error:", err);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
