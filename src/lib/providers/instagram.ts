import type { InfluencerProviderAdapter, ProviderInfluencer, ProviderSearchQuery, ProviderSearchResult } from "@/lib/providers/types";
import { getDirectoryUsernames } from "./instagram-directory";

const INSTAGRAM_GRAPH_BASE_URL = "https://graph.facebook.com/v19.0";

type InstagramMedia = {
  id: string;
  caption?: string;
  media_type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  media_url?: string;
  permalink: string;
  timestamp: string;
  like_count?: number;
  comments_count?: number;
  insights?: {
    data: Array<{
      name: string;
      values: Array<{ value: number }>;
    }>;
  };
};

type InstagramBusinessDiscovery = {
  id?: string;
  username?: string;
  name?: string;
  biography?: string;
  profile_picture_url?: string;
  followers_count?: number;
  follows_count?: number;
  media_count?: number;
  website?: string;
  media?: {
    data: InstagramMedia[];
  };
};

function normalizeUsername(value: string) {
  return value.replace(/^@/, "").trim();
}

/**
 * Calculate engagement rate from media data
 * Engagement Rate = (Total Engagement / Followers) / Number of Posts * 100
 */
function calculateEngagementRate(media: InstagramMedia[], followers: number): number {
  if (!media || media.length === 0 || !followers || followers === 0) {
    return 0;
  }

  let totalEngagement = 0;
  let validPostsCount = 0;

  for (const post of media) {
    const likes = post.like_count ?? 0;
    const comments = post.comments_count ?? 0;

    // Get saves from insights if available
    let saves = 0;
    if (post.insights?.data) {
      const savedMetric = post.insights.data.find(m => m.name === "saved");
      if (savedMetric?.values?.[0]?.value) {
        saves = savedMetric.values[0].value;
      }
    }

    const postEngagement = likes + comments + saves;
    if (postEngagement > 0) {
      totalEngagement += postEngagement;
      validPostsCount++;
    }
  }

  if (validPostsCount === 0) {
    return 0;
  }

  // Average engagement per post / followers * 100
  const avgEngagementPerPost = totalEngagement / validPostsCount;
  const engagementRate = (avgEngagementPerPost / followers) * 100;

  return Math.round(engagementRate * 100) / 100; // Round to 2 decimal places
}

/**
 * Automatically detect niches from bio and post captions
 * This enables niche-based search for real Instagram profiles
 */
function detectNiches(bio: string | null | undefined, media: InstagramMedia[]): string[] {
  const detectedNiches = new Set<string>();

  // Niche keywords mapping
  const nicheKeywords: Record<string, string[]> = {
    fashion: ["fashion", "style", "ootd", "outfit", "clothing", "apparel", "designer", "runway", "couture"],
    beauty: ["beauty", "makeup", "cosmetics", "skincare", "glow", "foundation", "lipstick", "eyeshadow"],
    fitness: ["fitness", "workout", "gym", "training", "exercise", "bodybuilding", "crossfit", "athlete"],
    wellness: ["wellness", "health", "mindfulness", "meditation", "selfcare", "healing", "holistic"],
    lifestyle: ["lifestyle", "living", "daily", "vlog", "blogger"],
    nutrition: ["nutrition", "diet", "healthy eating", "meal prep", "calories", "protein", "vitamins"],
    makeup: ["makeup", "mua", "beauty guru", "tutorial", "contour", "highlight"],
    skincare: ["skincare", "skin care", "serum", "moisturizer", "cleanser", "routine", "glow"],
    haircare: ["hair", "haircare", "hairstyle", "salon", "curls", "braids"],
    cooking: ["cooking", "chef", "recipe", "culinary", "baking", "kitchen"],
    travel: ["travel", "wanderlust", "explore", "adventure", "destination", "vacation", "trip"],
    dance: ["dance", "dancer", "choreography", "ballet", "hiphop"],
    food: ["food", "foodie", "restaurant", "cuisine", "tasty", "delicious", "yummy"],
    gym: ["gym", "gains", "muscle", "weights", "lifting", "strength"],
    yoga: ["yoga", "yogi", "namaste", "asana", "flow", "zen"],
    parenting: ["mom", "dad", "parent", "baby", "kids", "family", "motherhood", "fatherhood"],
    home: ["home", "decor", "interior", "design", "furniture", "renovation"],
    career: ["career", "professional", "business", "entrepreneur", "corporate"],
    productivity: ["productivity", "organization", "planner", "goals", "hustle"],
    tech: ["tech", "technology", "gadget", "software", "coding", "developer", "programming"],
    gadgets: ["gadget", "electronics", "device", "smartphone", "tablet"],
    finance: ["finance", "money", "investing", "stocks", "trading", "wealth"],
    gaming: ["gaming", "gamer", "esports", "streamer", "playstation", "xbox", "pc gaming"],
    comedy: ["comedy", "comedian", "funny", "humor", "jokes", "laugh"],
    entertainment: ["entertainment", "celebrity", "show", "movie", "tv"],
    music: ["music", "musician", "singer", "artist", "producer", "dj", "song"],
    art: ["art", "artist", "painting", "drawing", "creative", "gallery"],
    photography: ["photography", "photographer", "photo", "camera", "portrait", "landscape"],
    pets: ["pet", "dog", "cat", "puppy", "kitten", "animal lover"],
    crypto: ["crypto", "cryptocurrency", "bitcoin", "blockchain", "nft", "web3"],
    sports: ["sports", "athlete", "football", "basketball", "soccer", "tennis"],
  };

  // Combine bio and captions for analysis
  const textToAnalyze = [
    bio || "",
    ...media.slice(0, 10).map(post => post.caption || "")
  ].join(" ").toLowerCase();

  // Check each niche
  for (const [niche, keywords] of Object.entries(nicheKeywords)) {
    for (const keyword of keywords) {
      if (textToAnalyze.includes(keyword.toLowerCase())) {
        detectedNiches.add(niche);
        break; // Found a match for this niche, move to next
      }
    }
  }

  // Default to lifestyle if no niches detected
  if (detectedNiches.size === 0 && bio) {
    detectedNiches.add("lifestyle");
  }

  return Array.from(detectedNiches);
}

/**
 * Get average likes and comments from recent media
 */
function getAverageEngagement(media: InstagramMedia[]): { avgLikes: number; avgComments: number } {
  if (!media || media.length === 0) {
    return { avgLikes: 0, avgComments: 0 };
  }

  let totalLikes = 0;
  let totalComments = 0;
  let count = 0;

  for (const post of media) {
    if (post.like_count !== undefined) {
      totalLikes += post.like_count;
      count++;
    }
    if (post.comments_count !== undefined) {
      totalComments += post.comments_count;
    }
  }

  return {
    avgLikes: count > 0 ? Math.round(totalLikes / count) : 0,
    avgComments: count > 0 ? Math.round(totalComments / count) : 0,
  };
}

async function fetchInstagramProfile(username: string, userId: string, accessToken: string, requestedNiches?: string[]): Promise<ProviderInfluencer | null> {
  // Request comprehensive profile data including recent media
  // We fetch last 50 posts to calculate accurate engagement metrics (Increased from 25)
  const fields = [
    "id",
    "username",
    "name",
    "biography",
    "profile_picture_url",
    "followers_count",
    "follows_count",
    "media_count",
    "website",
    // Fetch recent media with engagement metrics
    "media.limit(50){id,caption,media_type,media_url,permalink,timestamp,like_count,comments_count}",
  ].join(",");

  const url = new URL(`${INSTAGRAM_GRAPH_BASE_URL}/${userId}`);
  url.searchParams.set("fields", `business_discovery.username(${username}){${fields}}`);
  url.searchParams.set("access_token", accessToken);

  try {
    const response = await fetch(url.toString(), {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });

    if (!response.ok) {
      console.warn(`Failed to fetch profile for ${username}: ${response.status}`);
      return null;
    }

    const payload = await response.json();
    const profile: InstagramBusinessDiscovery | undefined = payload?.business_discovery;

    if (!profile?.username) {
      return null;
    }

    // Calculate engagement metrics from actual post data
    const media = profile.media?.data || [];
    const followers = profile.followers_count || 0;
    const engagementRate = calculateEngagementRate(media, followers);
    const { avgLikes, avgComments } = getAverageEngagement(media);

    // Automatically detect niches from bio and post captions
    const autoDetectedNiches = detectNiches(profile.biography, media);

    // Combine query niches (if any) with auto-detected niches
    const allNiches = [...new Set([...(requestedNiches || []), ...autoDetectedNiches])];

    // Extract recent post data for additional context
    const recentPosts = media.slice(0, 10).map(post => ({
      id: post.id,
      caption: post.caption?.substring(0, 100), // First 100 chars
      type: post.media_type,
      url: post.permalink,
      timestamp: post.timestamp,
      likes: post.like_count,
      comments: post.comments_count,
    }));

    return {
      external_id: profile.id || profile.username,
      platform: "instagram",
      username: profile.username,
      full_name: profile.name ?? null,
      avatar_url: profile.profile_picture_url ?? null,
      bio: profile.biography ?? null,
      followers: followers,
      following: profile.follows_count ?? null,
      posts_count: profile.media_count ?? null,
      website_url: profile.website ?? null,
      engagement_rate: engagementRate > 0 ? engagementRate : null,
      avg_likes: avgLikes > 0 ? avgLikes : null,
      avg_comments: avgComments > 0 ? avgComments : null,
      raw: {
        provider: "instagram_graph",
        profile_url: `https://www.instagram.com/${profile.username}/`,
        business_discovery: profile,
        recent_posts: recentPosts,
        engagement_metrics: {
          engagement_rate: engagementRate,
          avg_likes: avgLikes,
          avg_comments: avgComments,
          posts_analyzed: media.length,
        },
        detected_niches: autoDetectedNiches, // Store what was auto-detected
      },
      niches: allNiches, // Use combined niches
    };
  } catch (error) {
    console.warn(`Error processing profile ${username}`, error);
    return null;
  }
}

async function searchInstagram(query: ProviderSearchQuery): Promise<ProviderSearchResult> {
  const accessToken = process.env.INSTAGRAM_GRAPH_ACCESS_TOKEN;
  const igUserId = process.env.INSTAGRAM_GRAPH_USER_ID;

  if (!accessToken || !igUserId) {
    throw new Error("Missing Instagram Graph env. Set INSTAGRAM_GRAPH_ACCESS_TOKEN and INSTAGRAM_GRAPH_USER_ID.");
  }

  const rawQuery = (query.query || "").trim();
  if (!rawQuery) {
    throw new Error("Instagram search requires a query (username or keyword).");
  }

  // Check if it's a direct username search
  const isUsernameSearch = rawQuery.startsWith("@");

  if (isUsernameSearch) {
    const username = normalizeUsername(rawQuery);
    const profile = await fetchInstagramProfile(username, igUserId, accessToken, query.niches);
    return { influencers: profile ? [profile] : [] };
  }

  // Directory Fallback for Keywords/Hashtags
  const tag = rawQuery.replace(/^#/, "").replace(/\s+/g, "");
  const usernames = getDirectoryUsernames(tag);

  if (usernames.length === 0) {
    return { influencers: [] };
  }

  const limit = query.limit ? Math.min(query.limit, 20) : 10;

  const results: ProviderInfluencer[] = [];
  const validUsernames = usernames.slice(0, limit + 5);

  const BATCH_SIZE = 5;
  for (let i = 0; i < validUsernames.length; i += BATCH_SIZE) {
    if (results.length >= limit) break;

    const batch = validUsernames.slice(i, i + BATCH_SIZE);
    if (i > 0) await new Promise(r => setTimeout(r, 200));

    const tasks = batch.map(u => fetchInstagramProfile(u, igUserId, accessToken, query.niches));
    const profiles = await Promise.all(tasks);

    for (const p of profiles) {
      if (p) results.push(p);
    }
  }

  return { influencers: results };
}

export const instagramAdapter: InfluencerProviderAdapter = {
  provider: "instagram_graph",
  platforms: ["instagram"],
  search: searchInstagram,
};
