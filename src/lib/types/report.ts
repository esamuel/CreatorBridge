// Influencer Report Types

export interface InfluencerReport {
  id: string;
  influencer_id: string;
  generated_at: string;

  // Basic Info
  profile: {
    username: string;
    full_name: string;
    avatar_url: string | null;
    platform: string;
    verified: boolean;
    bio: string | null;
  };

  // Key Metrics
  metrics: {
    followers: number;
    followers_growth: number; // % this month
    engagement_rate: number;
    credibility_score: number;
  };

  // Risk Analysis (Disqualification Signs)
  risk_analysis: {
    purchased_followers: boolean;
    bot_comments: boolean;
    declining_followers: boolean;
  };

  // Highlights
  highlights: {
    total_posts: number;
    avg_likes: number;
    avg_comments: number;
    avg_reel_views: number;
    sponsored_performance: number; // %
  };

  // Follower Types
  follower_types: {
    real_followers: number;
    mass_followers: number;
    influencers: number;
    suspicious: number;
  };

  // Hashtags & Mentions
  hashtags: string[];
  top_mentions: Array<{ username: string; url: string }>;
  top_interests: string[];

  // Audience Demographics
  audience: {
    gender: {
      female: number;
      male: number;
      unlisted: number;
    };
    age_groups: Array<{
      range: string;
      female: number;
      male: number;
    }>;
    ethnicities: Array<{
      name: string;
      percentage: number;
      color: string;
    }>;
    countries: Array<{
      name: string;
      code: string;
      percentage: number;
      flag: string;
    }>;
    cities: Array<{
      name: string;
      country_flag: string;
      percentage: number;
    }>;
    languages: Array<{
      name: string;
      percentage: number;
    }>;
  };

  // Follower Growth History
  follower_history: Array<{
    date: string;
    followers: number;
  }>;

  // Notable Followers
  notable_followers: Array<{
    username: string;
    avatar_url: string | null;
    followers: number;
  }>;
}

// Report Preview (shown in modal before full report)
export interface ReportPreview {
  influencer_id: string;
  profile: InfluencerReport["profile"];
  metrics: InfluencerReport["metrics"];
  follower_types: InfluencerReport["follower_types"];
}
