import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import {
  useInMemoryMode,
  updateInfluencerInList,
  removeInfluencerFromList,
} from "@/lib/lists/demo-storage";

type RouteContext = { params: Promise<{ id: string; influencerId: string }> };

// PATCH /api/lists/[id]/influencers/[influencerId] - Update influencer in list
export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const { id: listId, influencerId } = await context.params;
    const body = await request.json();

    const updates: { notes?: string; tags?: string[]; status?: string } = {};
    if (body.notes !== undefined) updates.notes = body.notes;
    if (body.tags !== undefined) updates.tags = body.tags;
    if (body.status !== undefined) updates.status = body.status;

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: "No updates provided" }, { status: 400 });
    }

    // Check in-memory first
    if (useInMemoryMode) {
      const updated = updateInfluencerInList(listId, influencerId, updates as Parameters<typeof updateInfluencerInList>[2]);
      if (!updated) {
        return NextResponse.json({ error: "Influencer not found in list" }, { status: 404 });
      }
      return NextResponse.json({ data: updated });
    }

    const supabase = createSupabaseAdminClient();

    const { data, error } = await supabase
      .from("list_influencers")
      .update(updates)
      .eq("list_id", listId)
      .eq("influencer_id", influencerId)
      .select()
      .single();

    if (error) {
      console.error("Update list influencer error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (!data) {
      return NextResponse.json({ error: "Influencer not found in list" }, { status: 404 });
    }

    return NextResponse.json({ data });
  } catch (err) {
    console.error("List influencer API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// DELETE /api/lists/[id]/influencers/[influencerId] - Remove single influencer from list
export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const { id: listId, influencerId } = await context.params;

    // Check in-memory first
    if (useInMemoryMode) {
      removeInfluencerFromList(listId, influencerId);
      return NextResponse.json({ success: true });
    }

    const supabase = createSupabaseAdminClient();

    const { error } = await supabase
      .from("list_influencers")
      .delete()
      .eq("list_id", listId)
      .eq("influencer_id", influencerId);

    if (error) {
      console.error("Remove influencer error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("List influencer API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
