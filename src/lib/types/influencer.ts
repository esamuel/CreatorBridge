// Influencer types for CreatorBridge

export type InfluencerPlatform = "instagram" | "tiktok" | "youtube";
export type InfluencerGender = "male" | "female" | "other" | "unknown";
export type AuditGrade = "A" | "B" | "C" | "D" | "F";
export type AuditDecision = "go" | "no-go" | "test";

export interface BrandCollab {
  brand_name: string;
  campaign_type?: string;
  date?: string;
  deliverables?: string;
  performance?: {
    views?: number;
    engagement_rate?: number;
  };
}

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

  // Reels Performance Metrics
  reels_median_views: number;
  reels_views_to_followers_ratio: number;
  reels_engagement_rate: number;
  reels_save_rate: number;
  reels_share_rate: number;
  reels_comment_rate: number;
  reels_avg_watch_time: number;
  reels_retention_25pct: number;
  reels_retention_50pct: number;
  reels_retention_100pct: number;
  reels_non_follower_reach_pct: number;
  reels_posting_frequency: number;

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

  // Audit & Quality Scores
  audit_brand_fit_score: number | null;
  audit_safety_score: number | null;
  audit_authenticity_score: number | null;
  audit_growth_stability_score: number | null;
  audit_overall_grade: AuditGrade | null;
  audit_notes: Record<string, any>;
  audit_risk_flags: string[];
  audit_last_updated: string | null;

  // Collaboration Readiness
  collaboration_readiness_score: number | null;
  past_brand_collabs: BrandCollab[];
  deliverables_proposed: string[];
  media_kit_url: string | null;
  usage_rights_terms: Record<string, any>;

  // ROI Metrics
  estimated_cpv: number | null;
  estimated_cpm: number | null;
  estimated_cpe: number | null;
  pricing_rate: number | null;
  pricing_currency: string;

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

  // Audit & Reels Performance filters
  audit_grade?: AuditGrade[];
  reels_engagement_min?: number;
  reels_save_rate_min?: number;
  reels_views_to_followers_min?: number;
  brand_fit_score_min?: number;
  authenticity_score_min?: number;
  pricing_max?: number;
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

// =====================================================================
// REELS METRICS TYPES
// =====================================================================

export interface ReelsMetric {
  id: string;
  influencer_id: string;
  reel_url: string | null;
  reel_external_id: string | null;
  reel_title: string | null;

  // Core metrics
  views: number;
  reach: number;
  likes: number;
  comments: number;
  shares: number;
  saves: number;

  // Watch time & retention
  watch_time_seconds: number;
  avg_watch_percentage: number;
  retention_data: Record<string, number>; // {"25": 45, "50": 25, "75": 15, "100": 8}

  // Discovery metrics
  profile_visits: number;
  link_clicks: number;
  non_follower_reach: number;

  // Velocity
  views_24h: number;
  views_48h: number;

  // Content analysis
  duration_seconds: number;
  content_type: string | null;
  hook_quality_score: number | null;

  // Timestamps
  posted_at: string | null;
  fetched_at: string;
  created_at: string;
  updated_at: string;
}

// =====================================================================
// AUDIT SYSTEM TYPES
// =====================================================================

export interface ProfileSnapshot {
  handle: string;
  platform: InfluencerPlatform;
  niche: string;
  followers: number;
  avg_reels_views: number;
  country: string;
  top_audience_countries: { country: string; pct: number }[];
  contact: string;
  past_collabs: string[];
  deliverables: string;
  usage_rights: string;
}

export interface BrandFitSafety {
  visual_style_match: boolean;
  values_aligned: boolean;
  no_competitor_ties: boolean;
  compliant_claims: boolean;
  no_copyright_issues: boolean;
  content_safe: boolean;
  notes: string;
}

export interface AudienceQuality {
  demographics_match: boolean;
  realistic_growth: boolean;
  authentic_comments: boolean;
  healthy_engagement: boolean;
  story_views_consistent: boolean;
  non_follower_reach_pct: number;
  notes: string;
}

export interface ReelsMetricsSummary {
  median_views: number;
  views_to_followers_ratio: number;
  engagement_rate: number;
  save_rate: number;
  share_rate: number;
  comment_rate: number;
  avg_watch_time: number;
  retention_25pct: number;
  retention_50pct: number;
  retention_100pct: number;
  velocity_24h_pct: number;
  non_follower_reach_pct: number;
  profile_visit_rate: number;
  posting_frequency: number;
}

export interface GrowthStability {
  follower_growth_90d: number;
  no_engagement_drops: boolean;
  content_evolution_aligned: boolean;
  notes: string;
}

export interface PricingROI {
  proposed_rate: number;
  currency: string;
  deliverables: string;
  usage_rights_duration: string;
  usage_rights_territory: string;
  exclusivity_fee: number;
  expected_views: number;
  expected_engagements: number;
  cpv: number;
  cpm: number;
  cpe: number;
  estimated_revenue?: number;
  estimated_roas?: number;
}

export interface CollaborationReadiness {
  responsive_professional: boolean;
  clear_creative_process: boolean;
  open_to_guidelines: boolean;
  can_integrate_naturally: boolean;
  will_use_utm_links: boolean;
  can_deliver_raw_files: boolean;
  notes: string;
}

export interface TestPlan {
  test_type: string;
  num_reels: number;
  duration_weeks: number;
  utm_tracking: boolean;
  kpis: string[];
  measurement_window_days: number;
  makegood_threshold: number;
  bonus_threshold: number;
}

export interface InfluencerAudit {
  id: string;
  influencer_id: string;
  workspace_id: string;
  audited_by: string | null;

  // Checklist sections
  profile_snapshot: ProfileSnapshot;
  brand_fit_safety: BrandFitSafety;
  audience_quality: AudienceQuality;
  reels_metrics_summary: ReelsMetricsSummary;
  growth_stability: GrowthStability;
  risk_flags: string[];
  pricing_roi: PricingROI;
  collaboration_readiness: CollaborationReadiness;

  // Decision
  overall_grade: AuditGrade;
  go_no_go: AuditDecision;
  decision_notes: string;
  test_plan: TestPlan | null;

  created_at: string;
  updated_at: string;
}

// Audit filter options for search
export interface AuditFilters {
  audit_grade?: AuditGrade[];
  reels_engagement_min?: number;
  reels_save_rate_min?: number;
  brand_fit_score_min?: number;
  authenticity_score_min?: number;
  pricing_max?: number;
}
