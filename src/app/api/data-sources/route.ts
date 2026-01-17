import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import type { CreateDataSourceInput } from "@/lib/types/data-sources";

async function getWorkspaceId() {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("workspaces")
    .select("id")
    .limit(1)
    .single();

  if (!error && data) {
    return data.id;
  }

  const { data: user } = await supabase
    .schema("auth")
    .from("users")
    .select("id")
    .limit(1)
    .single();

  if (!user?.id) {
    return null;
  }

  const { data: workspace, error: workspaceError } = await supabase
    .from("workspaces")
    .insert({
      name: "Default Workspace",
      owner_id: user.id,
    })
    .select("id")
    .single();

  if (workspaceError || !workspace) {
    return null;
  }

  await supabase.from("workspace_members").insert({
    workspace_id: workspace.id,
    user_id: user.id,
    role: "owner",
  });

  return workspace.id;
}

// GET /api/data-sources - list data sources for workspace
export async function GET() {
  try {
    const supabase = createSupabaseAdminClient();
    const workspaceId = await getWorkspaceId();

    if (!workspaceId) {
      return NextResponse.json({ error: "Workspace not found" }, { status: 404 });
    }

    const { data, error } = await supabase
      .from("data_sources")
      .select("*")
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ data: data || [] });
  } catch (err) {
    console.error("Data sources API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// POST /api/data-sources - create data source
export async function POST(request: NextRequest) {
  try {
    const supabase = createSupabaseAdminClient();
    const workspaceId = await getWorkspaceId();

    if (!workspaceId) {
      return NextResponse.json({ error: "Workspace not found" }, { status: 404 });
    }

    const body: CreateDataSourceInput = await request.json();

    if (!body.provider || !body.name) {
      return NextResponse.json({ error: "Provider and name are required" }, { status: 400 });
    }

    const insertData = {
      workspace_id: workspaceId,
      provider: body.provider,
      name: body.name.trim(),
      platform: body.platform ?? null,
      status: body.status ?? "active",
      config: body.config ?? {},
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from("data_sources")
      .insert(insertData)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ data }, { status: 201 });
  } catch (err) {
    console.error("Data sources API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
