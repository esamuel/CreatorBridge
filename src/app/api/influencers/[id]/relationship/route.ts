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

// GET /api/influencers/[id]/relationship - Get relationship data for an influencer
export async function GET(
    request: NextRequest,
    props: { params: Promise<{ id: string }> }
) {
    const params = await props.params;
    try {
        const supabase = createSupabaseAdminClient();
        const workspaceId = await getDemoWorkspaceId(supabase);

        if (!workspaceId) {
            return NextResponse.json({ data: null });
        }

        const { data: relationship, error } = await supabase
            .from("influencer_relationships")
            .select("*")
            .eq("workspace_id", workspaceId)
            .eq("influencer_id", params.id)
            .single();

        if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
            console.error("Relationship fetch error:", error);
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json({ data: relationship || null });
    } catch (err) {
        console.error("Relationship API error:", err);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

// POST /api/influencers/[id]/relationship - Create or update relationship data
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

        // Upsert relationship data
        const { data: relationship, error } = await supabase
            .from("influencer_relationships")
            .upsert({
                workspace_id: workspaceId,
                influencer_id: params.id,
                primary_email: body.primary_email || null,
                secondary_email: body.secondary_email || null,
                phone: body.phone || null,
                whatsapp: body.whatsapp || null,
                instagram_dm: body.instagram_dm || null,
                other_contacts: body.other_contacts || {},
                custom_fields: body.custom_fields || {},
                coupon_codes: body.coupon_codes || [],
                stage: body.stage || 'prospect',
                notes: body.notes || null,
                performance_rating: body.performance_rating || null,
                communication_rating: body.communication_rating || null,
                updated_at: new Date().toISOString(),
            }, {
                onConflict: 'workspace_id,influencer_id'
            })
            .select()
            .single();

        if (error) {
            console.error("Relationship upsert error:", error);
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json({ data: relationship });
    } catch (err) {
        console.error("Relationship API error:", err);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

// PATCH /api/influencers/[id]/relationship - Partial update
export async function PATCH(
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

        // Get existing relationship
        const { data: existing } = await supabase
            .from("influencer_relationships")
            .select("*")
            .eq("workspace_id", workspaceId)
            .eq("influencer_id", params.id)
            .single();

        // Merge with existing data
        const updateData: any = {
            updated_at: new Date().toISOString(),
        };

        if (body.primary_email !== undefined) updateData.primary_email = body.primary_email;
        if (body.secondary_email !== undefined) updateData.secondary_email = body.secondary_email;
        if (body.phone !== undefined) updateData.phone = body.phone;
        if (body.whatsapp !== undefined) updateData.whatsapp = body.whatsapp;
        if (body.instagram_dm !== undefined) updateData.instagram_dm = body.instagram_dm;
        if (body.stage !== undefined) updateData.stage = body.stage;
        if (body.notes !== undefined) updateData.notes = body.notes;
        if (body.performance_rating !== undefined) updateData.performance_rating = body.performance_rating;
        if (body.communication_rating !== undefined) updateData.communication_rating = body.communication_rating;

        // Merge JSONB fields
        if (body.other_contacts !== undefined) {
            updateData.other_contacts = { ...(existing?.other_contacts || {}), ...body.other_contacts };
        }
        if (body.custom_fields !== undefined) {
            updateData.custom_fields = { ...(existing?.custom_fields || {}), ...body.custom_fields };
        }
        if (body.coupon_codes !== undefined) {
            updateData.coupon_codes = body.coupon_codes;
        }

        const { data: relationship, error } = await supabase
            .from("influencer_relationships")
            .upsert({
                workspace_id: workspaceId,
                influencer_id: params.id,
                ...updateData,
            }, {
                onConflict: 'workspace_id,influencer_id'
            })
            .select()
            .single();

        if (error) {
            console.error("Relationship update error:", error);
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json({ data: relationship });
    } catch (err) {
        console.error("Relationship API error:", err);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
