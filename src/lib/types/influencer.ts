// Influencer types for CreatorBridge

export type InfluencerPlatform = "instagram" | "tiktok" | "youtube";
export type InfluencerGender = "male" | "female" | "other" | "unknown";

export interface Influencer {
  id: string;
  platform: InfluencerPlatform;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
  bio: string | null;

  // Metrics
  followers: number;
  following: number;
  posts_count: number;
  engagement_rate: number;
  avg_likes: number;
  avg_comments: number;
  avg_reel_views: number;
  avg_story_views: number;

  // Contact
  contact_email: string | null;
  contact_phone: string | null;
  website_url: string | null;
  is_business_account: boolean;
  is_verified: boolean;

  // Demographics
  gender: InfluencerGender;
  age_range: string | null;
  language: string;

  // Location
  country: string | null;
  country_code: string | null;
  city: string | null;

  // Categories
  niches: string[];
  hashtags: string[];

  // Audience
  audience_gender: Record<string, number>;
  audience_age: Record<string, number>;
  audience_top_countries: { country: string; pct: number }[];
  audience_interests: string[];
  audience_credibility: number;

  // Brand
  has_brand_collabs: boolean;
  brand_mentions: string[];

  // Activity
  last_posted_at: string | null;
  profile_updated_at: string;

  // Meta
  external_id: string | null;
  data_source: string;
  created_at: string;
}

// Search filters
export interface InfluencerSearchFilters {
  query?: string; // keyword / @username / hashtag
  platform?: InfluencerPlatform;

  // Followers
  followers_min?: number;
  followers_max?: number;

  // Engagement
  engagement_min?: number;
  engagement_max?: number;

  // Location
  country_code?: string;
  city?: string;

  // Contact
  has_email?: boolean;
  has_phone?: boolean;

  // Account type
  is_business?: boolean;
  is_verified?: boolean;

  // Niche / categories
  niches?: string[];

  // Audience
  audience_credibility_min?: number;

  // Activity
  last_posted_days?: number; // posted within last N days

  // Brand
  has_brand_collabs?: boolean;

  // Gender
  gender?: InfluencerGender;

  // Language
  language?: string;

  // Phase 1: Hidden Gem filters
  hidden_gem?: boolean; // 10k-100k followers, >3% engagement, no commercial links, >10% growth
}

export interface InfluencerSearchParams extends InfluencerSearchFilters {
  page?: number;
  limit?: number;
  sort_by?: "followers" | "engagement_rate" | "avg_likes" | "last_posted_at";
  sort_order?: "asc" | "desc";
}

export interface InfluencerSearchResult {
  data: Influencer[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

// Niches/categories for filter UI
export const INFLUENCER_NICHES = [
  "Fashion",
  "Beauty",
  "Fitness",
  "Travel",
  "Food",
  "Lifestyle",
  "Tech",
  "Gaming",
  "Music",
  "Art",
  "Photography",
  "Business",
  "Finance",
  "Education",
  "Health",
  "Parenting",
  "Pets",
  "Sports",
  "Entertainment",
  "Comedy",
  "DIY",
  "Home",
  "Automotive",
  "Crypto",
  "NFT",
] as const;

// Countries for filter UI
export const POPULAR_COUNTRIES = [
  { code: "US", name: "United States" },
  { code: "GB", name: "United Kingdom" },
  { code: "CA", name: "Canada" },
  { code: "AU", name: "Australia" },
  { code: "DE", name: "Germany" },
  { code: "FR", name: "France" },
  { code: "IT", name: "Italy" },
  { code: "ES", name: "Spain" },
  { code: "BR", name: "Brazil" },
  { code: "MX", name: "Mexico" },
  { code: "IN", name: "India" },
  { code: "JP", name: "Japan" },
  { code: "KR", name: "South Korea" },
  { code: "IL", name: "Israel" },
  { code: "AE", name: "UAE" },
  { code: "SA", name: "Saudi Arabia" },
  { code: "NL", name: "Netherlands" },
  { code: "SE", name: "Sweden" },
  { code: "PL", name: "Poland" },
  { code: "TR", name: "Turkey" },
] as const;

// Follower tiers for filter UI
export const FOLLOWER_TIERS = [
  { label: "Nano (1K–10K)", min: 1000, max: 10000 },
  { label: "Micro (10K–50K)", min: 10000, max: 50000 },
  { label: "Mid (50K–500K)", min: 50000, max: 500000 },
  { label: "Macro (500K–1M)", min: 500000, max: 1000000 },
  { label: "Mega (1M+)", min: 1000000, max: undefined },
] as const;
