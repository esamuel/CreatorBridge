import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { getProviderAdapter } from "@/lib/providers/registry";
import { upsertProviderInfluencers } from "@/lib/providers/ingest";
import type { InfluencerPlatform } from "@/lib/types/influencer";

type RemoteSearchRequest = {
  source_id?: string;
  platform?: InfluencerPlatform;
  query?: string;
  limit?: number;
  cursor?: string;
  followers_min?: number;
  followers_max?: number;
  niches?: string[];
};

// POST /api/influencers/search/remote
export async function POST(request: NextRequest) {
  try {
    const supabase = createSupabaseAdminClient();
    const body: RemoteSearchRequest = await request.json();

    if (!body.source_id) {
      return NextResponse.json({ error: "source_id is required" }, { status: 400 });
    }

    let platform = body.platform;
    const { data: source, error: sourceError } = await supabase
      .from("data_sources")
      .select("id, provider, platform, status")
      .eq("id", body.source_id)
      .single();

    if (sourceError || !source) {
      return NextResponse.json({ error: "Data source not found" }, { status: 404 });
    }

    if (source.status !== "active") {
      return NextResponse.json({ error: "Data source is not active" }, { status: 400 });
    }

    const sourceId = source.id;
    const provider = source.provider;
    platform = source.platform ?? platform;

    const adapter = getProviderAdapter(provider);
    if (!adapter) {
      return NextResponse.json({ error: "Unsupported provider" }, { status: 400 });
    }

    if (platform && !adapter.platforms.includes(platform)) {
      return NextResponse.json({ error: "Provider does not support platform" }, { status: 400 });
    }

    const { data: job, error: jobError } = await supabase
      .from("influencer_fetch_jobs")
      .insert({
        source_id: sourceId,
        status: "running",
        query: body ?? {},
        started_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (jobError) {
      return NextResponse.json({ error: jobError.message }, { status: 500 });
    }

    try {
      const result = await adapter.search({
        query: body.query,
        platform,
        limit: body.limit ? Math.min(body.limit, 100) : undefined,
        cursor: body.cursor,
        followers_min: body.followers_min,
        followers_max: body.followers_max,
        niches: body.niches,
      });

      const stats = await upsertProviderInfluencers(supabase, {
        sourceId,
        provider,
        influencers: result.influencers,
      });

      await supabase
        .from("influencer_fetch_jobs")
        .update({
          status: "succeeded",
          stats: {
            ...stats,
            returned: result.influencers.length,
            next_cursor: result.next_cursor ?? null,
          },
          completed_at: new Date().toISOString(),
        })
        .eq("id", job.id);

      return NextResponse.json({
        data: result.influencers,
        next_cursor: result.next_cursor ?? null,
        stats,
        job_id: job.id,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Provider search failed";
      await supabase
        .from("influencer_fetch_jobs")
        .update({
          status: "failed",
          error_message: message,
          completed_at: new Date().toISOString(),
        })
        .eq("id", job.id);

      return NextResponse.json({ error: message }, { status: 500 });
    }
  } catch (err) {
    console.error("Remote search API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
