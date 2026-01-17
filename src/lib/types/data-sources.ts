import type { InfluencerPlatform } from "@/lib/types/influencer";

export type DataSourceStatus = "active" | "paused" | "disabled";

export interface DataSource {
  id: string;
  workspace_id: string;
  provider: string;
  name: string;
  platform: InfluencerPlatform | null;
  status: DataSourceStatus;
  config: Record<string, unknown>;
  last_sync_at: string | null;
  created_at: string;
  updated_at: string;
}

export type CreateDataSourceInput = {
  provider: string;
  name: string;
  platform?: InfluencerPlatform | null;
  status?: DataSourceStatus;
  config?: Record<string, unknown>;
};

export type UpdateDataSourceInput = Partial<CreateDataSourceInput>;

export type FetchJobStatus = "queued" | "running" | "succeeded" | "failed";

export interface InfluencerFetchJob {
  id: string;
  source_id: string;
  requested_by: string | null;
  status: FetchJobStatus;
  query: Record<string, unknown>;
  stats: Record<string, unknown>;
  error_message: string | null;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
}

export interface InfluencerExternalProfile {
  id: string;
  influencer_id: string;
  source_id: string | null;
  platform: InfluencerPlatform;
  provider: string;
  external_id: string;
  username: string | null;
  profile_url: string | null;
  raw_profile: Record<string, unknown>;
  fetched_at: string | null;
  created_at: string;
}
