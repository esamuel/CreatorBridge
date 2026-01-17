import type { InfluencerProviderAdapter } from "@/lib/providers/types";
import { instagramAdapter } from "@/lib/providers/instagram";
import { tiktokAdapter } from "@/lib/providers/tiktok";
import { youtubeAdapter } from "@/lib/providers/youtube";

const PROVIDERS: InfluencerProviderAdapter[] = [
  instagramAdapter,
  tiktokAdapter,
  youtubeAdapter,
];

export function getProviderAdapter(provider: string): InfluencerProviderAdapter | undefined {
  return PROVIDERS.find((adapter) => adapter.provider === provider);
}

export function listProviderAdapters(): InfluencerProviderAdapter[] {
  return PROVIDERS;
}
