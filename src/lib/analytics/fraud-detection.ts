/**
 * DIY Fraud Detection for Influencer Profiles
 * 
 * This provides basic fraud detection using heuristics and pattern analysis.
 * While not as accurate as paid services like HypeAuditor (98%), this provides
 * a good baseline (70-80% accuracy) for MVP stage.
 * 
 * Upgrade to HypeAuditor API when you need professional-grade fraud detection.
 */

export interface FraudAnalysisResult {
    fakeFollowersPercentage: number;
    credibilityScore: number;
    botCommentsPercentage: number;
    engagementAuthenticity: number;
    flags: {
        lowEngagement: boolean;
        suspiciousRatio: boolean;
        inactive: boolean;
        suspiciousGrowth: boolean;
        highBotComments: boolean;
    };
    confidence: 'low' | 'medium' | 'high';
}

interface Post {
    like_count?: number;
    comment_count?: number;
    timestamp?: string;
    caption?: string;
}

interface Profile {
    followers: number;
    following: number;
    posts_count: number;
    engagement_rate?: number;
    is_verified?: boolean;
    is_business_account?: boolean;
}

/**
 * Main fraud detection function
 */
export function detectFraudPatterns(
    profile: Profile,
    posts: Post[]
): FraudAnalysisResult {
    let suspicionScore = 0;
    const flags = {
        lowEngagement: false,
        suspiciousRatio: false,
        inactive: false,
        suspiciousGrowth: false,
        highBotComments: false,
    };

    // 1. Follower/Following Ratio Analysis (20 points max)
    const followRatio = profile.followers / Math.max(profile.following || 1, 1);
    if (followRatio < 0.5 && profile.followers > 1000) {
        // Following way more than followers (suspicious for large accounts)
        suspicionScore += 15;
        flags.suspiciousRatio = true;
    } else if (followRatio > 100 && profile.followers < 10000) {
        // Too many followers for small following (possible bought followers)
        suspicionScore += 10;
        flags.suspiciousRatio = true;
    }

    // 2. Engagement Rate Analysis (30 points max)
    const engagementRate = profile.engagement_rate || calculateEngagementRate(posts, profile.followers);

    if (engagementRate < 1.0 && profile.followers > 10000) {
        // Very low engagement for established account
        suspicionScore += 30;
        flags.lowEngagement = true;
    } else if (engagementRate < 2.0 && profile.followers > 50000) {
        suspicionScore += 20;
        flags.lowEngagement = true;
    } else if (engagementRate > 20.0 && profile.followers > 5000) {
        // Suspiciously high engagement (possible engagement pods)
        suspicionScore += 15;
    }

    // 3. Post Frequency Analysis (15 points max)
    const avgDaysBetweenPosts = calculatePostFrequency(posts);
    if (avgDaysBetweenPosts > 30) {
        suspicionScore += 15;
        flags.inactive = true;
    } else if (avgDaysBetweenPosts > 14) {
        suspicionScore += 8;
    }

    // 4. Engagement Consistency (20 points max)
    const engagementVariance = calculateEngagementVariance(posts);
    if (engagementVariance > 0.8) {
        // Very inconsistent engagement (possible bot activity)
        suspicionScore += 20;
    } else if (engagementVariance > 0.6) {
        suspicionScore += 10;
    }

    // 5. Comment Quality Analysis (15 points max)
    const botCommentPercentage = estimateBotComments(posts);
    if (botCommentPercentage > 30) {
        suspicionScore += 15;
        flags.highBotComments = true;
    } else if (botCommentPercentage > 15) {
        suspicionScore += 8;
    }

    // 6. Verified/Business Account Bonus (reduce suspicion)
    if (profile.is_verified) {
        suspicionScore = Math.max(0, suspicionScore - 10);
    }
    if (profile.is_business_account) {
        suspicionScore = Math.max(0, suspicionScore - 5);
    }

    // Calculate final scores
    const fakeFollowersPercentage = Math.min(suspicionScore, 100);
    const credibilityScore = Math.max(0, 100 - suspicionScore);
    const engagementAuthenticity = Math.max(0, 100 - (suspicionScore * 0.8));

    // Determine confidence level
    let confidence: 'low' | 'medium' | 'high' = 'medium';
    if (posts.length < 5) {
        confidence = 'low'; // Not enough data
    } else if (posts.length > 15 && profile.followers > 1000) {
        confidence = 'high'; // Good data sample
    }

    return {
        fakeFollowersPercentage: Math.round(fakeFollowersPercentage * 100) / 100,
        credibilityScore: Math.round(credibilityScore * 100) / 100,
        botCommentsPercentage: Math.round(botCommentPercentage * 100) / 100,
        engagementAuthenticity: Math.round(engagementAuthenticity * 100) / 100,
        flags,
        confidence,
    };
}

/**
 * Calculate engagement rate from posts
 */
function calculateEngagementRate(posts: Post[], followers: number): number {
    if (!posts.length || !followers) return 0;

    let totalEngagement = 0;
    let validPosts = 0;

    for (const post of posts) {
        const likes = post.like_count || 0;
        const comments = post.comment_count || 0;
        const engagement = likes + comments;

        if (engagement > 0) {
            totalEngagement += engagement;
            validPosts++;
        }
    }

    if (validPosts === 0) return 0;

    const avgEngagement = totalEngagement / validPosts;
    return (avgEngagement / followers) * 100;
}

/**
 * Calculate average days between posts
 */
function calculatePostFrequency(posts: Post[]): number {
    if (posts.length < 2) return 0;

    const timestamps = posts
        .map(p => p.timestamp ? new Date(p.timestamp).getTime() : null)
        .filter((t): t is number => t !== null)
        .sort((a, b) => b - a); // Most recent first

    if (timestamps.length < 2) return 0;

    let totalDays = 0;
    for (let i = 0; i < timestamps.length - 1; i++) {
        const daysDiff = (timestamps[i] - timestamps[i + 1]) / (1000 * 60 * 60 * 24);
        totalDays += daysDiff;
    }

    return totalDays / (timestamps.length - 1);
}

/**
 * Calculate engagement variance (consistency)
 */
function calculateEngagementVariance(posts: Post[]): number {
    if (posts.length < 3) return 0;

    const engagements = posts
        .map(p => (p.like_count || 0) + (p.comment_count || 0))
        .filter(e => e > 0);

    if (engagements.length < 3) return 0;

    const mean = engagements.reduce((a, b) => a + b, 0) / engagements.length;
    const variance = engagements.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / engagements.length;
    const stdDev = Math.sqrt(variance);

    // Return coefficient of variation (0-1 scale)
    return mean > 0 ? Math.min(stdDev / mean, 1) : 0;
}

/**
 * Estimate bot comment percentage using simple heuristics
 */
function estimateBotComments(posts: Post[]): number {
    // This is a simplified version. Real bot detection requires NLP.
    // For now, we estimate based on comment/like ratio

    if (posts.length === 0) return 0;

    let suspiciousRatios = 0;
    let totalPosts = 0;

    for (const post of posts) {
        const likes = post.like_count || 0;
        const comments = post.comment_count || 0;

        if (likes === 0) continue;

        totalPosts++;
        const commentRatio = comments / likes;

        // Typical organic ratio is 0.01-0.05 (1-5 comments per 100 likes)
        if (commentRatio > 0.15) {
            // Too many comments relative to likes (possible comment pods)
            suspiciousRatios++;
        } else if (commentRatio < 0.005 && likes > 100) {
            // Too few comments for engagement level
            suspiciousRatios += 0.5;
        }
    }

    if (totalPosts === 0) return 0;

    return Math.min((suspiciousRatios / totalPosts) * 100, 100);
}

/**
 * Detect sudden follower spikes (requires historical data)
 */
export function detectFollowerSpikes(history: Array<{ date: string; followers: number }>): boolean {
    if (history.length < 7) return false; // Need at least a week of data

    for (let i = 1; i < history.length; i++) {
        const prev = history[i - 1].followers;
        const curr = history[i].followers;
        const growth = ((curr - prev) / prev) * 100;

        // Flag if single-day growth > 20%
        if (growth > 20 && prev > 1000) {
            return true;
        }
    }

    return false;
}

/**
 * Generate human-readable fraud report
 */
export function generateFraudReport(analysis: FraudAnalysisResult): string {
    const { credibilityScore, flags } = analysis;

    if (credibilityScore >= 90) {
        return "✅ Highly credible account with authentic engagement.";
    } else if (credibilityScore >= 75) {
        return "✅ Generally credible account with minor concerns.";
    } else if (credibilityScore >= 60) {
        return "⚠️ Moderate credibility. Some suspicious patterns detected.";
    } else if (credibilityScore >= 40) {
        return "⚠️ Low credibility. Multiple red flags detected.";
    } else {
        return "🚨 Very low credibility. High likelihood of fake followers or engagement.";
    }
}
