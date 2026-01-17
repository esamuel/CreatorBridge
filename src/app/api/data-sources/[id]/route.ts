import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import type { UpdateDataSourceInput } from "@/lib/types/data-sources";

type RouteContext = { params: Promise<{ id: string }> };

// GET /api/data-sources/[id]
export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const supabase = createSupabaseAdminClient();

    const { data, error } = await supabase
      .from("data_sources")
      .select("*")
      .eq("id", id)
      .single();

    if (error || !data) {
      return NextResponse.json({ error: "Data source not found" }, { status: 404 });
    }

    return NextResponse.json({ data });
  } catch (err) {
    console.error("Data source API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// PATCH /api/data-sources/[id]
export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const supabase = createSupabaseAdminClient();
    const body: UpdateDataSourceInput = await request.json();

    const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (body.provider !== undefined) updates.provider = body.provider;
    if (body.name !== undefined) updates.name = body.name.trim();
    if (body.platform !== undefined) updates.platform = body.platform;
    if (body.status !== undefined) updates.status = body.status;
    if (body.config !== undefined) updates.config = body.config;

    const { data, error } = await supabase
      .from("data_sources")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error || !data) {
      return NextResponse.json({ error: "Data source not found" }, { status: 404 });
    }

    return NextResponse.json({ data });
  } catch (err) {
    console.error("Data source API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// DELETE /api/data-sources/[id]
export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const supabase = createSupabaseAdminClient();

    const { error } = await supabase.from("data_sources").delete().eq("id", id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Data source API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
