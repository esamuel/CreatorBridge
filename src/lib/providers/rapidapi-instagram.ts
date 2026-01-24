import type { InfluencerProviderAdapter, ProviderInfluencer, ProviderSearchQuery, ProviderSearchResult } from "@/lib/providers/types";

const RAPIDAPI_BASE_URL = "https://instagram-scraper-api2.p.rapidapi.com/v1";

interface RapidAPIProfile {
    id: string;
    username: string;
    full_name: string;
    biography: string;
    profile_pic_url: string;
    profile_pic_url_hd: string;
    follower_count: number;
    following_count: number;
    media_count: number;
    is_verified: boolean;
    is_business_account: boolean;
    business_category_name?: string;
    external_url?: string;
    public_email?: string;
    contact_phone_number?: string;
    is_private: boolean;
}

interface RapidAPIPost {
    id: string;
    code: string;
    taken_at: number;
    like_count: number;
    comment_count: number;
    play_count?: number;
    caption?: string;
    media_type: number;
}

async function makeRapidAPIRequest(endpoint: string, params: Record<string, string> = {}) {
    const apiKey = process.env.RAPIDAPI_KEY;
    const apiHost = process.env.RAPIDAPI_INSTAGRAM_HOST || "instagram-scraper-api2.p.rapidapi.com";

    if (!apiKey) {
        throw new Error("RAPIDAPI_KEY environment variable is not set. Get your key from https://rapidapi.com/");
    }

    const url = new URL(`${RAPIDAPI_BASE_URL}${endpoint}`);
    Object.entries(params).forEach(([key, value]) => {
        url.searchParams.set(key, value);
    });

    const response = await fetch(url.toString(), {
        method: "GET",
        headers: {
            "X-RapidAPI-Key": apiKey,
            "X-RapidAPI-Host": apiHost,
        },
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`RapidAPI request failed: ${response.status} - ${errorText}`);
    }

    return response.json();
}

async function fetchProfileWithPosts(username: string): Promise<ProviderInfluencer | null> {
    try {
        // Get profile info
        const profile: RapidAPIProfile = await makeRapidAPIRequest("/info", {
            username_or_id_or_url: username,
        });

        // Skip private accounts
        if (profile.is_private) {
            console.log(`Skipping private account: ${username}`);
            return null;
        }

        // Get recent posts for engagement calculation
        const postsData = await makeRapidAPIRequest("/posts", {
            username_or_id_or_url: username,
            url_embed_safe: "true",
        });

        const posts: RapidAPIPost[] = postsData.items || [];

        // Calculate engagement metrics
        const followers = profile.follower_count || 0;
        let totalLikes = 0;
        let totalComments = 0;
        let validPosts = 0;

        for (const post of posts.slice(0, 20)) {
            if (post.like_count > 0) {
                totalLikes += post.like_count;
                totalComments += post.comment_count || 0;
                validPosts++;
            }
        }

        const avgLikes = validPosts > 0 ? Math.round(totalLikes / validPosts) : 0;
        const avgComments = validPosts > 0 ? Math.round(totalComments / validPosts) : 0;
        const engagementRate = followers > 0 && validPosts > 0
            ? ((totalLikes + totalComments) / validPosts / followers) * 100
            : 0;

        // Auto-detect niches from bio
        const niches = detectNichesFromBio(profile.biography || "");

        return {
            external_id: profile.id,
            platform: "instagram",
            username: profile.username,
            full_name: profile.full_name || null,
            avatar_url: profile.profile_pic_url_hd || profile.profile_pic_url || null,
            bio: profile.biography || null,
            followers: followers,
            following: profile.following_count || null,
            posts_count: profile.media_count || null,
            website_url: profile.external_url || null,
            engagement_rate: Math.round(engagementRate * 100) / 100,
            avg_likes: avgLikes,
            avg_comments: avgComments,
            is_verified: profile.is_verified || false,
            niches,
            raw: {
                provider: "rapidapi_instagram",
                profile_url: `https://www.instagram.com/${profile.username}/`,
                profile,
                recent_posts: posts.slice(0, 10).map(p => ({
                    id: p.id,
                    code: p.code,
                    likes: p.like_count,
                    comments: p.comment_count,
                    caption: p.caption?.substring(0, 100),
                })),
                engagement_metrics: {
                    engagement_rate: engagementRate,
                    avg_likes: avgLikes,
                    avg_comments: avgComments,
                    posts_analyzed: validPosts,
                },
            },
        };
    } catch (error) {
        console.error(`Failed to fetch profile ${username}:`, error);
        return null;
    }
}

function detectNichesFromBio(bio: string): string[] {
    const niches = new Set<string>();
    const lowerBio = bio.toLowerCase();

    const nicheKeywords: Record<string, string[]> = {
        fashion: ["fashion", "style", "ootd", "outfit", "clothing"],
        beauty: ["beauty", "makeup", "skincare", "cosmetics"],
        fitness: ["fitness", "gym", "workout", "training", "athlete"],
        travel: ["travel", "wanderlust", "explore", "adventure"],
        food: ["food", "foodie", "chef", "cooking", "recipe"],
        lifestyle: ["lifestyle", "blogger", "vlogger", "influencer"],
        tech: ["tech", "technology", "gadget", "developer"],
        gaming: ["gaming", "gamer", "streamer", "esports"],
        photography: ["photography", "photographer", "photo"],
        music: ["music", "musician", "artist", "singer"],
        wellness: ["wellness", "health", "mindfulness", "yoga"],
        parenting: ["mom", "dad", "parent", "family"],
        business: ["business", "entrepreneur", "ceo"],
    };

    for (const [niche, keywords] of Object.entries(nicheKeywords)) {
        for (const keyword of keywords) {
            if (lowerBio.includes(keyword)) {
                niches.add(niche);
                break;
            }
        }
    }

    return niches.size > 0 ? Array.from(niches) : ["lifestyle"];
}

async function searchInstagram(query: ProviderSearchQuery): Promise<ProviderSearchResult> {
    const rawQuery = (query.query || "").trim();

    if (!rawQuery) {
        throw new Error("Search query is required");
    }

    // Direct username search
    if (rawQuery.startsWith("@")) {
        const username = rawQuery.slice(1);
        const profile = await fetchProfileWithPosts(username);
        return { influencers: profile ? [profile] : [] };
    }

    // Hashtag search
    if (rawQuery.startsWith("#")) {
        const hashtag = rawQuery.slice(1);

        try {
            const hashtagData = await makeRapidAPIRequest("/hashtag", {
                hashtag,
                amount: "50",
            });

            const posts = hashtagData.items || [];
            const usernames = new Set<string>();

            // Extract unique usernames from posts
            for (const post of posts) {
                if (post.user?.username) {
                    usernames.add(post.user.username);
                }
            }

            // Fetch profiles for unique users
            const limit = query.limit || 10;
            const profiles: ProviderInfluencer[] = [];

            for (const username of Array.from(usernames).slice(0, limit + 5)) {
                if (profiles.length >= limit) break;

                const profile = await fetchProfileWithPosts(username);
                if (profile) {
                    profiles.push(profile);
                }
                // Small delay to avoid rate limiting
                await new Promise(resolve => setTimeout(resolve, 300));
            }

            return { influencers: profiles };
        } catch (error) {
            console.error(`Hashtag search failed for #${hashtag}:`, error);
            return { influencers: [] };
        }
    }

    // Keyword search
    try {
        const searchData = await makeRapidAPIRequest("/search", {
            query: rawQuery,
        });

        const users = searchData.users || [];
        const limit = query.limit || 10;
        const profiles: ProviderInfluencer[] = [];

        for (const user of users.slice(0, limit + 5)) {
            if (profiles.length >= limit) break;

            if (user.username) {
                const profile = await fetchProfileWithPosts(user.username);
                if (profile) {
                    profiles.push(profile);
                }
                await new Promise(resolve => setTimeout(resolve, 300));
            }
        }

        return { influencers: profiles };
    } catch (error) {
        console.error(`Keyword search failed for "${rawQuery}":`, error);
        return { influencers: [] };
    }
}

export const rapidAPIInstagramAdapter: InfluencerProviderAdapter = {
    provider: "rapidapi_instagram",
    platforms: ["instagram"],
    search: searchInstagram,
};
