import type { InfluencerProviderAdapter, ProviderSearchQuery, ProviderSearchResult, ProviderInfluencer } from "@/lib/providers/types";

const TIKTOK_API_BASE_URL = "https://open.tiktokapis.com/v2";

type TikTokUserInfo = {
  user?: {
    id?: string;
    username?: string;
    display_name?: string;
    bio_description?: string;
    avatar_url?: string;
    follower_count?: number;
    following_count?: number;
    video_count?: number;
    likes_count?: number;
    is_verified?: boolean;
  };
};

function normalizeUsername(value: string) {
  return value.replace(/^@/, "").trim();
}

async function searchTikTok(query: ProviderSearchQuery): Promise<ProviderSearchResult> {
  const accessToken = process.env.TIKTOK_ACCESS_TOKEN;

  if (!accessToken) {
    throw new Error("Missing TikTok API credentials. Set TIKTOK_ACCESS_TOKEN environment variable.");
  }

  if (!query.query) {
    throw new Error("TikTok search requires a username query.");
  }

  const username = normalizeUsername(query.query);
  if (!username) {
    throw new Error("TikTok search requires a valid username.");
  }

  // TikTok API user info endpoint
  const url = new URL(`${TIKTOK_API_BASE_URL}/user/info/`);

  const response = await fetch(url.toString(), {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      username: username,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`TikTok API error: ${response.status} ${errorBody}`);
  }

  const payload: TikTokUserInfo = await response.json();
  const user = payload?.user;

  if (!user?.username) {
    return { influencers: [] };
  }

  // Calculate engagement rate if we have the data
  let engagementRate = null;
  if (user.likes_count && user.video_count && user.follower_count && user.follower_count > 0) {
    const avgLikes = user.likes_count / user.video_count;
    const rate = (avgLikes / user.follower_count) * 100;
    // Round to 2 decimal places and cap at 100%
    engagementRate = Math.min(Math.round(rate * 100) / 100, 100);
  }

  const influencer: ProviderInfluencer = {
    external_id: user.id || user.username,
    platform: "tiktok",
    username: user.username,
    full_name: user.display_name ?? null,
    avatar_url: user.avatar_url ?? null,
    bio: user.bio_description ?? null,
    followers: user.follower_count ?? null,
    posts_count: user.video_count ?? null,
    engagement_rate: engagementRate,
    avg_likes: user.likes_count && user.video_count ? Math.round(user.likes_count / user.video_count) : null,
    is_verified: user.is_verified ?? null,
    raw: {
      provider: "tiktok_api",
      profile_url: `https://www.tiktok.com/@${user.username}`,
      user_info: user,
    },
  };

  return { influencers: [influencer] };
}

export const tiktokAdapter: InfluencerProviderAdapter = {
  provider: "tiktok_api",
  platforms: ["tiktok"],
  search: searchTikTok,
};
