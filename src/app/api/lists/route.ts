import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import type { CreateListInput, List } from "@/lib/types/list";
import { inMemoryLists, useInMemoryMode, setInMemoryMode } from "@/lib/lists/demo-storage";

// Get or create demo workspace
async function getDemoWorkspaceId(supabase: ReturnType<typeof createSupabaseAdminClient>): Promise<string | null> {
  // Check for existing workspace
  const { data: existing } = await supabase
    .from("workspaces")
    .select("id")
    .limit(1)
    .single();

  if (existing) {
    return existing.id;
  }

  // No workspace exists and we can't create one without auth users
  // Enable in-memory mode for demo
  setInMemoryMode(true);
  return null;
}

// GET /api/lists - Get all lists
export async function GET() {
  try {
    const supabase = createSupabaseAdminClient();
    const workspaceId = await getDemoWorkspaceId(supabase);

    // If in-memory mode, return stored lists
    if (useInMemoryMode || !workspaceId) {
      const lists = Array.from(inMemoryLists.values()).sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      return NextResponse.json({ data: lists });
    }

    // Get lists with influencer count from database
    const { data: lists, error } = await supabase
      .from("lists")
      .select(`
        *,
        list_influencers(count)
      `)
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Lists fetch error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Transform to include influencer_count
    const listsWithCount = (lists || []).map((list) => ({
      ...list,
      influencer_count: list.list_influencers?.[0]?.count || 0,
      list_influencers: undefined,
    }));

    return NextResponse.json({ data: listsWithCount });
  } catch (err) {
    console.error("Lists API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// POST /api/lists - Create a new list
export async function POST(request: NextRequest) {
  try {
    const supabase = createSupabaseAdminClient();
    const workspaceId = await getDemoWorkspaceId(supabase);

    const body: CreateListInput = await request.json();

    if (!body.name || body.name.trim() === "") {
      return NextResponse.json({ error: "List name is required" }, { status: 400 });
    }

    // If in-memory mode, store in memory
    if (useInMemoryMode || !workspaceId) {
      const newList: List & { influencer_count: number } = {
        id: crypto.randomUUID(),
        workspace_id: "demo",
        name: body.name.trim(),
        description: body.description?.trim() || null,
        color: body.color || "#6366f1",
        created_by: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        influencer_count: 0,
      };
      inMemoryLists.set(newList.id, newList);
      return NextResponse.json({ data: newList }, { status: 201 });
    }

    const { data: list, error } = await supabase
      .from("lists")
      .insert({
        workspace_id: workspaceId,
        name: body.name.trim(),
        description: body.description?.trim() || null,
        color: body.color || "#6366f1",
      })
      .select()
      .single();

    if (error) {
      console.error("List create error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ data: { ...list, influencer_count: 0 } }, { status: 201 });
  } catch (err) {
    console.error("Lists API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
