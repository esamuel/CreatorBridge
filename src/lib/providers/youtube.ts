import type { InfluencerProviderAdapter, ProviderSearchQuery, ProviderSearchResult, ProviderInfluencer } from "@/lib/providers/types";

const YOUTUBE_API_BASE_URL = "https://www.googleapis.com/youtube/v3";

type YouTubeChannelSnippet = {
  title?: string;
  description?: string;
  customUrl?: string;
  thumbnails?: {
    default?: { url?: string };
    medium?: { url?: string };
    high?: { url?: string };
  };
};

type YouTubeChannelStatistics = {
  subscriberCount?: string;
  videoCount?: string;
  viewCount?: string;
};

type YouTubeChannel = {
  id?: string;
  snippet?: YouTubeChannelSnippet;
  statistics?: YouTubeChannelStatistics;
};

type YouTubeSearchResponse = {
  items?: YouTubeChannel[];
};

function normalizeUsername(value: string) {
  return value.replace(/^@/, "").trim();
}

async function searchYouTube(query: ProviderSearchQuery): Promise<ProviderSearchResult> {
  const apiKey = process.env.YOUTUBE_API_KEY;

  if (!apiKey) {
    throw new Error("Missing YouTube API credentials. Set YOUTUBE_API_KEY environment variable.");
  }

  if (!query.query) {
    throw new Error("YouTube search requires a username or channel query.");
  }

  const username = normalizeUsername(query.query);
  if (!username) {
    throw new Error("YouTube search requires a valid username or channel name.");
  }

  // Try searching by forUsername first (legacy username)
  let url = new URL(`${YOUTUBE_API_BASE_URL}/channels`);
  url.searchParams.set("part", "snippet,statistics");
  url.searchParams.set("forUsername", username);
  url.searchParams.set("key", apiKey);

  let response = await fetch(url.toString(), {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`YouTube API error: ${response.status} ${errorBody}`);
  }

  let payload: YouTubeSearchResponse = await response.json();

  // If no results, try searching by handle (new @handle format)
  if (!payload.items || payload.items.length === 0) {
    url = new URL(`${YOUTUBE_API_BASE_URL}/channels`);
    url.searchParams.set("part", "snippet,statistics");
    url.searchParams.set("forHandle", username);
    url.searchParams.set("key", apiKey);

    response = await fetch(url.toString(), {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`YouTube API error: ${response.status} ${errorBody}`);
    }

    payload = await response.json();
  }

  // If still no results, try searching by channel name
  if (!payload.items || payload.items.length === 0) {
    url = new URL(`${YOUTUBE_API_BASE_URL}/search`);
    url.searchParams.set("part", "snippet");
    url.searchParams.set("q", username);
    url.searchParams.set("type", "channel");
    url.searchParams.set("maxResults", "1");
    url.searchParams.set("key", apiKey);

    response = await fetch(url.toString(), {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`YouTube API error: ${response.status} ${errorBody}`);
    }

    const searchPayload = await response.json();

    if (searchPayload.items && searchPayload.items.length > 0) {
      const channelId = searchPayload.items[0].id?.channelId;

      if (channelId) {
        // Fetch full channel details
        url = new URL(`${YOUTUBE_API_BASE_URL}/channels`);
        url.searchParams.set("part", "snippet,statistics");
        url.searchParams.set("id", channelId);
        url.searchParams.set("key", apiKey);

        response = await fetch(url.toString(), {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });

        if (response.ok) {
          payload = await response.json();
        }
      }
    }
  }

  if (!payload.items || payload.items.length === 0) {
    return { influencers: [] };
  }

  const channel = payload.items[0];
  const snippet = channel.snippet;
  const stats = channel.statistics;

  if (!channel.id || !snippet) {
    return { influencers: [] };
  }

  const subscriberCount = stats?.subscriberCount ? parseInt(stats.subscriberCount, 10) : null;
  const videoCount = stats?.videoCount ? parseInt(stats.videoCount, 10) : null;
  const viewCount = stats?.viewCount ? parseInt(stats.viewCount, 10) : null;

  // Calculate basic engagement rate estimate
  let engagementRate = null;
  if (viewCount && videoCount && subscriberCount && subscriberCount > 0 && videoCount > 0) {
    const avgViews = viewCount / videoCount;
    const rate = (avgViews / subscriberCount) * 100;
    // Round to 2 decimal places and cap at 100%
    engagementRate = Math.min(Math.round(rate * 100) / 100, 100);
  }

  const influencer: ProviderInfluencer = {
    external_id: channel.id,
    platform: "youtube",
    username: snippet.customUrl || snippet.title || channel.id,
    full_name: snippet.title ?? null,
    avatar_url: snippet.thumbnails?.high?.url || snippet.thumbnails?.medium?.url || snippet.thumbnails?.default?.url || null,
    bio: snippet.description ?? null,
    followers: subscriberCount,
    posts_count: videoCount,
    engagement_rate: engagementRate,
    avg_likes: viewCount && videoCount ? Math.round(viewCount / videoCount) : null,
    raw: {
      provider: "youtube_data",
      profile_url: `https://www.youtube.com/channel/${channel.id}`,
      channel_data: channel,
    },
  };

  return { influencers: [influencer] };
}

export const youtubeAdapter: InfluencerProviderAdapter = {
  provider: "youtube_data",
  platforms: ["youtube"],
  search: searchYouTube,
};
