import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import type { AddInfluencerToListInput } from "@/lib/types/list";
import {
  useInMemoryMode,
  addInfluencerToList,
  removeInfluencerFromList,
  inMemoryLists,
} from "@/lib/lists/demo-storage";

type RouteContext = { params: Promise<{ id: string }> };

// POST /api/lists/[id]/influencers - Add influencer(s) to a list
export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const { id: listId } = await context.params;
    const body = await request.json();
    
    // Support both single and bulk add
    const influencers: AddInfluencerToListInput[] = Array.isArray(body) ? body : [body];

    if (influencers.length === 0) {
      return NextResponse.json({ error: "No influencers provided" }, { status: 400 });
    }

    const supabase = createSupabaseAdminClient();

    // Check in-memory first
    if (useInMemoryMode) {
      if (!inMemoryLists.has(listId)) {
        return NextResponse.json({ error: "List not found" }, { status: 404 });
      }
      
      // Fetch influencer data from database
      const influencerIds = influencers.map((inf) => inf.influencer_id);
      const { data: influencerData } = await supabase
        .from("influencers")
        .select("id, username, full_name, avatar_url, followers, engagement_rate, platform, contact_email, niches")
        .in("id", influencerIds);
      
      const influencerMap = new Map(influencerData?.map((i) => [i.id, i]) || []);
      
      const added = influencers.map((inf) =>
        addInfluencerToList(listId, inf.influencer_id, influencerMap.get(inf.influencer_id) || undefined)
      );
      
      return NextResponse.json({
        data: added,
        added: added.length,
        message: `Added ${added.length} influencer(s) to list`,
      }, { status: 201 });
    }

    // Check if list exists
    const { data: list, error: listError } = await supabase
      .from("lists")
      .select("id")
      .eq("id", listId)
      .single();

    if (listError || !list) {
      // Fallback to in-memory
      if (inMemoryLists.has(listId)) {
        const added = influencers.map((inf) =>
          addInfluencerToList(listId, inf.influencer_id, undefined)
        );
        return NextResponse.json({
          data: added,
          added: added.length,
          message: `Added ${added.length} influencer(s) to list`,
        }, { status: 201 });
      }
      return NextResponse.json({ error: "List not found" }, { status: 404 });
    }

    // Prepare insert data
    const insertData = influencers.map((inf) => ({
      list_id: listId,
      influencer_id: inf.influencer_id,
      notes: inf.notes || null,
      tags: inf.tags || [],
      status: inf.status || "new",
    }));

    // Insert (upsert to handle duplicates gracefully)
    const { data, error } = await supabase
      .from("list_influencers")
      .upsert(insertData, { onConflict: "list_id,influencer_id" })
      .select();

    if (error) {
      console.error("Add influencer error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ 
      data, 
      added: data?.length || 0,
      message: `Added ${data?.length || 0} influencer(s) to list`
    }, { status: 201 });
  } catch (err) {
    console.error("List influencers API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// DELETE /api/lists/[id]/influencers - Remove influencer(s) from a list
// Body: { influencer_ids: string[] }
export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const { id: listId } = await context.params;
    const body = await request.json();
    const influencerIds: string[] = body.influencer_ids || [];

    if (influencerIds.length === 0) {
      return NextResponse.json({ error: "No influencer IDs provided" }, { status: 400 });
    }

    // Check in-memory first
    if (useInMemoryMode) {
      influencerIds.forEach((id) => removeInfluencerFromList(listId, id));
      return NextResponse.json({
        success: true,
        removed: influencerIds.length,
        message: `Removed ${influencerIds.length} influencer(s) from list`,
      });
    }

    const supabase = createSupabaseAdminClient();

    const { error } = await supabase
      .from("list_influencers")
      .delete()
      .eq("list_id", listId)
      .in("influencer_id", influencerIds);

    if (error) {
      console.error("Remove influencer error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ 
      success: true, 
      removed: influencerIds.length,
      message: `Removed ${influencerIds.length} influencer(s) from list`
    });
  } catch (err) {
    console.error("List influencers API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
