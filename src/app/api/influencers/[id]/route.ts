import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

// GET /api/influencers/[id] - Get a single influencer by ID
export async function GET(
    request: NextRequest,
    props: { params: Promise<{ id: string }> }
) {
    const params = await props.params;
    try {
        const supabase = createSupabaseAdminClient();
        const influencerId = params.id;

        const { data: influencer, error } = await supabase
            .from("influencers")
            .select("*")
            .eq("id", influencerId)
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                // No rows returned
                return NextResponse.json({ error: "Influencer not found" }, { status: 404 });
            }
            console.error("Influencer fetch error:", error);
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        if (!influencer) {
            return NextResponse.json({ error: "Influencer not found" }, { status: 404 });
        }

        return NextResponse.json({ data: influencer });
    } catch (err) {
        console.error("Influencer API error:", err);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
