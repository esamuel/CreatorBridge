import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

// GET /api/outreach/campaigns/[id] - Get campaign details
export async function GET(
    request: NextRequest,
    props: { params: Promise<{ id: string }> }
) {
    const params = await props.params;
    try {
        const supabase = createSupabaseAdminClient();
        const campaignId = params.id;

        const { data: campaign, error } = await supabase
            .from("outreach_campaigns")
            .select("*")
            .eq("id", campaignId)
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                return NextResponse.json({ error: "Campaign not found" }, { status: 404 });
            }
            console.error("Campaign fetch error:", error);
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json({ data: campaign });
    } catch (err) {
        console.error("Campaign API error:", err);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

// PATCH /api/outreach/campaigns/[id] - Update campaign
export async function PATCH(
    request: NextRequest,
    props: { params: Promise<{ id: string }> }
) {
    const params = await props.params;
    try {
        const supabase = createSupabaseAdminClient();
        const campaignId = params.id;
        const body = await request.json();

        const updateData: any = {
            updated_at: new Date().toISOString(),
        };

        if (body.name !== undefined) updateData.name = body.name;
        if (body.status !== undefined) updateData.status = body.status;
        if (body.goal !== undefined) updateData.goal = body.goal;

        const { data: campaign, error } = await supabase
            .from("outreach_campaigns")
            .update(updateData)
            .eq("id", campaignId)
            .select()
            .single();

        if (error) {
            console.error("Campaign update error:", error);
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json({ data: campaign });
    } catch (err) {
        console.error("Campaign API error:", err);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

// DELETE /api/outreach/campaigns/[id] - Delete campaign
export async function DELETE(
    request: NextRequest,
    props: { params: Promise<{ id: string }> }
) {
    const params = await props.params;
    try {
        const supabase = createSupabaseAdminClient();
        const campaignId = params.id;

        const { error } = await supabase
            .from("outreach_campaigns")
            .delete()
            .eq("id", campaignId);

        if (error) {
            console.error("Campaign delete error:", error);
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json({ success: true });
    } catch (err) {
        console.error("Campaign API error:", err);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
