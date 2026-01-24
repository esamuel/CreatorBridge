import type { InfluencerReport, ReportPreview } from "@/lib/types/report";
import type { Influencer } from "@/lib/types/influencer";
import { detectFraudPatterns } from "@/lib/analytics/fraud-detection";
import { estimateAudienceDemographics, adjustForEngagement } from "@/lib/analytics/demographics-estimation";

// Generate a simpler report using mostly real data (where available)
// Now includes fraud detection and demographic estimation!
export function generateRealReport(influencer: Influencer, rawData?: any): InfluencerReport {

    // raw_data might contain 'recent_posts' from instagram adapter.
    const recentPosts = rawData?.recent_posts || [];
    const detectedNiches = rawData?.detected_niches || influencer.niches || [];

    // Check if data is from seed (mock)
    const isSeed = (influencer as any).data_source === "seed";

    // Run fraud detection on real data
    let fraudAnalysis = null;
    if (!isSeed && recentPosts.length > 0) {
        fraudAnalysis = detectFraudPatterns(
            {
                followers: influencer.followers,
                following: influencer.following || 0,
                posts_count: influencer.posts_count || 0,
                engagement_rate: influencer.engagement_rate,
                is_verified: influencer.is_verified,
                is_business_account: influencer.is_business_account,
            },
            recentPosts
        );
    }

    // Estimate audience demographics
    let demographics = null;
    if (!isSeed) {
        demographics = estimateAudienceDemographics({
            bio: influencer.bio,
            niches: influencer.niches,
            followers: influencer.followers,
            engagement_rate: influencer.engagement_rate,
            country_code: influencer.country_code,
        });

        // Adjust for engagement rate
        if (influencer.engagement_rate) {
            demographics = adjustForEngagement(demographics, influencer.engagement_rate);
        }
    }

    return {
        id: `report-${influencer.id}`,
        influencer_id: influencer.id,
        generated_at: new Date().toISOString(),

        profile: {
            username: influencer.username,
            full_name: isSeed ? `[DEMO] ${influencer.full_name || influencer.username}` : (influencer.full_name || influencer.username),
            avatar_url: influencer.avatar_url,
            platform: influencer.platform,
            verified: influencer.is_verified,
            bio: isSeed ? "This is a demo profile with mock data. Please delete this and search for real influencers." : influencer.bio,
        },

        metrics: {
            // ZERO OUT metrics if seeded to prevent "False Data" claims
            followers: isSeed ? 0 : influencer.followers,
            followers_growth: 0,
            engagement_rate: isSeed ? 0 : influencer.engagement_rate,
            credibility_score: fraudAnalysis ? fraudAnalysis.credibilityScore : 0,
        },

        risk_analysis: {
            purchased_followers: fraudAnalysis ? fraudAnalysis.flags.suspiciousRatio : false,
            bot_comments: fraudAnalysis ? fraudAnalysis.flags.highBotComments : false,
            declining_followers: fraudAnalysis ? fraudAnalysis.flags.inactive : false,
        },

        highlights: {
            total_posts: isSeed ? 0 : (influencer.posts_count || recentPosts.length || 0),
            avg_likes: isSeed ? 0 : (influencer.avg_likes || 0),
            avg_comments: isSeed ? 0 : (influencer.avg_comments || 0),
            avg_reel_views: isSeed ? 0 : (influencer.avg_reel_views || 0),
            sponsored_performance: 0,
        },

        // Follower types from fraud analysis
        follower_types: fraudAnalysis ? {
            real_followers: Math.round(100 - fraudAnalysis.fakeFollowersPercentage),
            mass_followers: 0,
            influencers: 0,
            suspicious: Math.round(fraudAnalysis.fakeFollowersPercentage),
        } : {
            real_followers: 0,
            mass_followers: 0,
            influencers: 0,
            suspicious: 0,
        },

        hashtags: influencer.hashtags || [],
        top_mentions: [],
        top_interests: detectedNiches,

        // Audience Demographics - Use estimates if available
        audience: demographics ? {
            gender: demographics.gender,
            age_groups: Object.entries(demographics.age).map(([range, percentage]) => ({
                range,
                female: Math.round(percentage * demographics.gender.female / 100),
                male: Math.round(percentage * demographics.gender.male / 100),
            })),
            ethnicities: [], // Not available in estimation
            countries: demographics.countries.map(c => ({
                name: c.name,
                code: c.code,
                percentage: c.percentage,
                flag: getFlagEmoji(c.code),
            })),
            cities: [], // Not available in estimation
            languages: [], // Not available in estimation
        } : {
            gender: { female: 0, male: 0, unlisted: 0 },
            age_groups: [],
            ethnicities: [],
            countries: [],
            cities: [],
            languages: [],
        },

        // Follower Growth History - UNAVAILABLE (will be built over time)
        follower_history: [],

        // Notable Followers - UNAVAILABLE
        notable_followers: [],
    };
}

// Helper function to get flag emoji from country code
function getFlagEmoji(countryCode: string): string {
    const codePoints = countryCode
        .toUpperCase()
        .split('')
        .map(char => 127397 + char.charCodeAt(0));
    return String.fromCodePoint(...codePoints);
}

export function generateReportPreview(influencer: Influencer): ReportPreview {
    const isSeed = (influencer as any).data_source === "seed";

    return {
        influencer_id: influencer.id,
        profile: {
            username: influencer.username,
            full_name: isSeed ? "[DEMO] " + (influencer.full_name || influencer.username) : (influencer.full_name || influencer.username),
            avatar_url: influencer.avatar_url,
            platform: influencer.platform,
            verified: influencer.is_verified,
            bio: isSeed ? "Demo profile" : influencer.bio,
        },
        metrics: {
            followers: isSeed ? 0 : influencer.followers,
            followers_growth: 0,
            engagement_rate: isSeed ? 0 : influencer.engagement_rate,
            credibility_score: 0
        },
        follower_types: {
            real_followers: 0,
            mass_followers: 0,
            influencers: 0,
            suspicious: 0
        }
    };
}
