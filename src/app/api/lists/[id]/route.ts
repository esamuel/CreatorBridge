import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import type { UpdateListInput } from "@/lib/types/list";
import {
  inMemoryLists,
  useInMemoryMode,
  getListInfluencers,
} from "@/lib/lists/demo-storage";

type RouteContext = { params: Promise<{ id: string }> };

// GET /api/lists/[id] - Get a single list with its influencers
export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;

    // Check in-memory first
    if (useInMemoryMode) {
      const list = inMemoryLists.get(id);
      if (!list) {
        return NextResponse.json({ error: "List not found" }, { status: 404 });
      }
      const influencers = getListInfluencers(id);
      return NextResponse.json({
        data: {
          ...list,
          influencer_count: influencers.length,
          influencers,
        },
      });
    }

    const supabase = createSupabaseAdminClient();

    // Get the list
    const { data: list, error: listError } = await supabase
      .from("lists")
      .select("*")
      .eq("id", id)
      .single();

    if (listError || !list) {
      // Fallback to in-memory
      const memList = inMemoryLists.get(id);
      if (memList) {
        const influencers = getListInfluencers(id);
        return NextResponse.json({
          data: { ...memList, influencer_count: influencers.length, influencers },
        });
      }
      return NextResponse.json({ error: "List not found" }, { status: 404 });
    }

    // Get influencers in this list with their details
    const { data: listInfluencers, error: influencersError } = await supabase
      .from("list_influencers")
      .select(`
        id,
        influencer_id,
        notes,
        tags,
        status,
        created_at,
        influencers (
          id,
          username,
          full_name,
          avatar_url,
          followers,
          engagement_rate,
          platform,
          contact_email,
          niches
        )
      `)
      .eq("list_id", id)
      .order("created_at", { ascending: false });

    if (influencersError) {
      console.error("List influencers fetch error:", influencersError);
    }

    // Transform the data
    const influencers = (listInfluencers || []).map((li) => ({
      id: li.id,
      influencer_id: li.influencer_id,
      notes: li.notes,
      tags: li.tags,
      status: li.status,
      created_at: li.created_at,
      influencer: li.influencers,
    }));

    return NextResponse.json({
      data: {
        ...list,
        influencer_count: influencers.length,
        influencers,
      },
    });
  } catch (err) {
    console.error("List API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// PATCH /api/lists/[id] - Update a list
export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body: UpdateListInput = await request.json();

    // Check in-memory first
    if (useInMemoryMode) {
      const list = inMemoryLists.get(id);
      if (!list) {
        return NextResponse.json({ error: "List not found" }, { status: 404 });
      }
      if (body.name !== undefined) list.name = body.name.trim();
      if (body.description !== undefined) list.description = body.description?.trim() || null;
      if (body.color !== undefined) list.color = body.color;
      list.updated_at = new Date().toISOString();
      inMemoryLists.set(id, list);
      return NextResponse.json({ data: list });
    }

    const supabase = createSupabaseAdminClient();

    const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (body.name !== undefined) updates.name = body.name.trim();
    if (body.description !== undefined) updates.description = body.description?.trim() || null;
    if (body.color !== undefined) updates.color = body.color;

    const { data: list, error } = await supabase
      .from("lists")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      // Fallback to in-memory
      const memList = inMemoryLists.get(id);
      if (memList) {
        if (body.name !== undefined) memList.name = body.name.trim();
        if (body.description !== undefined) memList.description = body.description?.trim() || null;
        if (body.color !== undefined) memList.color = body.color;
        memList.updated_at = new Date().toISOString();
        return NextResponse.json({ data: memList });
      }
      console.error("List update error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (!list) {
      return NextResponse.json({ error: "List not found" }, { status: 404 });
    }

    return NextResponse.json({ data: list });
  } catch (err) {
    console.error("List API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// DELETE /api/lists/[id] - Delete a list
export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;

    // Check in-memory first
    if (useInMemoryMode) {
      if (inMemoryLists.has(id)) {
        inMemoryLists.delete(id);
        return NextResponse.json({ success: true });
      }
      return NextResponse.json({ error: "List not found" }, { status: 404 });
    }

    const supabase = createSupabaseAdminClient();

    const { error } = await supabase.from("lists").delete().eq("id", id);

    if (error) {
      // Fallback to in-memory
      if (inMemoryLists.has(id)) {
        inMemoryLists.delete(id);
        return NextResponse.json({ success: true });
      }
      console.error("List delete error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("List API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
