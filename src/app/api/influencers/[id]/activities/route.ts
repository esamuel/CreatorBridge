import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

// Get demo workspace
async function getDemoWorkspaceId(supabase: ReturnType<typeof createSupabaseAdminClient>): Promise<string | null> {
    const { data: existing } = await supabase
        .from("workspaces")
        .select("id")
        .limit(1)
        .single();

    return existing?.id || null;
}

// GET /api/influencers/[id]/activities - Get activity log for an influencer
export async function GET(
    request: NextRequest,
    props: { params: Promise<{ id: string }> }
) {
    const params = await props.params;
    try {
        const supabase = createSupabaseAdminClient();
        const workspaceId = await getDemoWorkspaceId(supabase);

        if (!workspaceId) {
            return NextResponse.json({ data: [] });
        }

        const { searchParams } = new URL(request.url);
        const limit = parseInt(searchParams.get('limit') || '50');
        const offset = parseInt(searchParams.get('offset') || '0');

        const { data: activities, error } = await supabase
            .from("influencer_activities")
            .select("*")
            .eq("workspace_id", workspaceId)
            .eq("influencer_id", params.id)
            .order("created_at", { ascending: false })
            .range(offset, offset + limit - 1);

        if (error) {
            console.error("Activities fetch error:", error);
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json({ data: activities || [] });
    } catch (err) {
        console.error("Activities API error:", err);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

// POST /api/influencers/[id]/activities - Log a new activity
export async function POST(
    request: NextRequest,
    props: { params: Promise<{ id: string }> }
) {
    const params = await props.params;
    try {
        const supabase = createSupabaseAdminClient();
        const workspaceId = await getDemoWorkspaceId(supabase);

        if (!workspaceId) {
            return NextResponse.json({ error: "No workspace found" }, { status: 400 });
        }

        const body = await request.json();

        if (!body.activity_type || !body.title) {
            return NextResponse.json({ error: "activity_type and title are required" }, { status: 400 });
        }

        const { data: activity, error } = await supabase
            .from("influencer_activities")
            .insert({
                workspace_id: workspaceId,
                influencer_id: params.id,
                campaign_id: body.campaign_id || null,
                activity_type: body.activity_type,
                title: body.title,
                description: body.description || null,
                metadata: body.metadata || {},
            })
            .select()
            .single();

        if (error) {
            console.error("Activity create error:", error);
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json({ data: activity }, { status: 201 });
    } catch (err) {
        console.error("Activities API error:", err);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
