import type { SupabaseClient } from "@supabase/supabase-js";
import type { ProviderInfluencer } from "@/lib/providers/types";

type InfluencerInsert = {
  platform: string;
  username: string;
  full_name?: string | null;
  avatar_url?: string | null;
  bio?: string | null;
  followers?: number;
  posts_count?: number;
  engagement_rate?: number;
  avg_likes?: number;
  avg_comments?: number;
  website_url?: string | null;
  is_verified?: boolean;
  last_posted_at?: string | null;
  data_source?: string;
  external_id?: string | null;
  niches?: string[];
  hashtags?: string[];
};

export async function upsertProviderInfluencers(
  supabase: SupabaseClient,
  params: {
    sourceId: string | null;
    provider: string;
    influencers: ProviderInfluencer[];
  }
) {
  if (params.influencers.length === 0) {
    return { influencers_upserted: 0, external_profiles_upserted: 0 };
  }

  const influencerRows: InfluencerInsert[] = params.influencers.map((inf) => ({
    platform: inf.platform,
    username: inf.username,
    full_name: inf.full_name ?? null,
    avatar_url: inf.avatar_url ?? null,
    bio: inf.bio ?? null,
    followers: inf.followers ?? 0,
    posts_count: inf.posts_count ?? 0,
    engagement_rate: inf.engagement_rate ?? 0,
    avg_likes: inf.avg_likes ?? 0,
    avg_comments: inf.avg_comments ?? 0,
    website_url: inf.website_url ?? null,
    is_verified: inf.is_verified ?? false,
    last_posted_at: inf.last_posted_at ?? null,
    data_source: params.provider,
    external_id: inf.external_id,
    niches: inf.niches,
    hashtags: inf.niches, // Mirror niches to hashtags so #search works
  }));

  const { data: upsertedInfluencers, error: influencerError } = await supabase
    .from("influencers")
    .upsert(influencerRows, { onConflict: "platform,username" })
    .select("id, platform, username");

  if (influencerError) {
    throw new Error(influencerError.message);
  }

  const influencerIdByKey = new Map<string, string>();
  (upsertedInfluencers || []).forEach((row) => {
    influencerIdByKey.set(`${row.platform}:${row.username}`, row.id);
  });

  const externalRows = params.influencers.map((inf) => ({
    influencer_id: influencerIdByKey.get(`${inf.platform}:${inf.username}`),
    source_id: params.sourceId,
    platform: inf.platform,
    provider: params.provider,
    external_id: inf.external_id,
    username: inf.username,
    profile_url: inf.raw?.profile_url ?? null,
    raw_profile: inf.raw ?? {},
    fetched_at: new Date().toISOString(),
  })).filter((row) => row.influencer_id);

  const { data: upsertedExternal, error: externalError } = await supabase
    .from("influencer_external_profiles")
    .upsert(externalRows, { onConflict: "provider,external_id" })
    .select("id");

  if (externalError) {
    throw new Error(externalError.message);
  }

  return {
    influencers_upserted: upsertedInfluencers?.length || 0,
    external_profiles_upserted: upsertedExternal?.length || 0,
  };
}
