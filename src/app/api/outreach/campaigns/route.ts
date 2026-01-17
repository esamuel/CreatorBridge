import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import type { OutreachCampaign } from "@/lib/types/outreach";

// Get demo workspace (same pattern as lists)
async function getDemoWorkspaceId(supabase: ReturnType<typeof createSupabaseAdminClient>): Promise<string | null> {
    const { data: existing } = await supabase
        .from("workspaces")
        .select("id")
        .limit(1)
        .single();

    return existing?.id || null;
}

// GET /api/outreach/campaigns - Get all campaigns
export async function GET() {
    try {
        const supabase = createSupabaseAdminClient();
        const workspaceId = await getDemoWorkspaceId(supabase);

        if (!workspaceId) {
            return NextResponse.json({ data: [] });
        }

        const { data: campaigns, error } = await supabase
            .from("outreach_campaigns")
            .select(`
        *,
        email_templates:email_template_id (
          id,
          name,
          subject
        )
      `)
            .eq("workspace_id", workspaceId)
            .order("created_at", { ascending: false });

        if (error) {
            console.error("Campaigns fetch error:", error);
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json({ data: campaigns || [] });
    } catch (err) {
        console.error("Campaigns API error:", err);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

// POST /api/outreach/campaigns - Create a new campaign
export async function POST(request: NextRequest) {
    try {
        const supabase = createSupabaseAdminClient();
        const workspaceId = await getDemoWorkspaceId(supabase);

        if (!workspaceId) {
            return NextResponse.json({ error: "No workspace found" }, { status: 400 });
        }

        const body = await request.json();

        if (!body.name || body.name.trim() === "") {
            return NextResponse.json({ error: "Campaign name is required" }, { status: 400 });
        }

        const { data: campaign, error } = await supabase
            .from("outreach_campaigns")
            .insert({
                workspace_id: workspaceId,
                name: body.name.trim(),
                description: body.description?.trim() || null,
                email_template_id: body.email_template_id || null,
                status: body.status || 'draft',
            })
            .select()
            .single();

        if (error) {
            console.error("Campaign create error:", error);
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json({ data: campaign }, { status: 201 });
    } catch (err) {
        console.error("Campaigns API error:", err);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
