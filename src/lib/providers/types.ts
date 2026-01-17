import type { InfluencerPlatform } from "@/lib/types/influencer";

export type ProviderSearchQuery = {
  query?: string;
  platform?: InfluencerPlatform;
  limit?: number;
  cursor?: string;
  followers_min?: number;
  followers_max?: number;
  niches?: string[];
};

export type ProviderInfluencer = {
  external_id: string;
  platform: InfluencerPlatform;
  username: string;
  full_name?: string | null;
  avatar_url?: string | null;
  bio?: string | null;
  followers?: number | null;
  following?: number | null;
  engagement_rate?: number | null;
  posts_count?: number | null;
  avg_likes?: number | null;
  avg_comments?: number | null;
  website_url?: string | null;
  is_verified?: boolean | null;
  last_posted_at?: string | null;
  niches?: string[];
  raw?: Record<string, unknown>;
};

export type ProviderSearchResult = {
  influencers: ProviderInfluencer[];
  next_cursor?: string;
  raw?: Record<string, unknown>;
};

export interface InfluencerProviderAdapter {
  provider: string;
  platforms: InfluencerPlatform[];
  search: (query: ProviderSearchQuery) => Promise<ProviderSearchResult>;
  fetchByExternalId?: (externalId: string) => Promise<ProviderInfluencer | null>;
}
