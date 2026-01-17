/**
 * Sentiment Analysis Service
 * Analyzes influencer post comments to detect buying intent and engagement quality
 */

import { getGeminiClient } from '@/lib/ai/gemini-client';
import { createServiceClient } from '@/lib/supabase/service-client';

export interface SentimentResult {
    influencerId: string;
    sentimentScore: number; // 0-1, where 1 = high buying intent
    totalComments: number;
    buyingIntentCount: number;
    positiveCount: number;
    neutralCount: number;
    negativeCount: number;
}

export interface CommentData {
    text: string;
    postId?: string;
    platform: string;
}

/**
 * Analyze comments and calculate sentiment score
 */
export async function analyzeCommentSentiment(
    influencerId: string,
    comments: CommentData[]
): Promise<SentimentResult> {
    const gemini = getGeminiClient();

    // Batch comments in groups of 20 to avoid token limits
    const batchSize = 20;
    const batches = [];
    for (let i = 0; i < comments.length; i += batchSize) {
        batches.push(comments.slice(i, i + batchSize));
    }

    let buyingIntentCount = 0;
    let positiveCount = 0;
    let neutralCount = 0;
    let negativeCount = 0;

    const supabase = createServiceClient();

    // Process each batch
    for (const batch of batches) {
        const commentTexts = batch.map(c => c.text);
        const results = await gemini.analyzeSentiment(commentTexts);

        // Store results in database
        for (let i = 0; i < results.length; i++) {
            const result = results[i];
            const comment = batch[i];

            // Count sentiment types
            if (result.sentiment === 'buying_intent') buyingIntentCount++;
            else if (result.sentiment === 'positive') positiveCount++;
            else if (result.sentiment === 'negative') negativeCount++;
            else neutralCount++;

            // Store in database
            await supabase.from('comment_sentiment').insert({
                influencer_id: influencerId,
                platform: comment.platform,
                post_id: comment.postId,
                comment_text: result.comment,
                sentiment: result.sentiment,
                confidence: result.confidence,
                analyzed_by: 'gemini'
            });
        }
    }

    // Calculate overall sentiment score (weighted toward buying intent)
    // Formula: (buying_intent * 1.0 + positive * 0.3) / total_comments
    const totalComments = comments.length;
    const sentimentScore = totalComments > 0
        ? (buyingIntentCount * 1.0 + positiveCount * 0.3) / totalComments
        : 0;

    // Update influencer record with sentiment score
    await supabase
        .from('influencers')
        .update({
            sentiment_score: Math.min(sentimentScore, 1.0), // Cap at 1.0
            sentiment_analysis_at: new Date().toISOString()
        })
        .eq('id', influencerId);

    return {
        influencerId,
        sentimentScore,
        totalComments,
        buyingIntentCount,
        positiveCount,
        neutralCount,
        negativeCount
    };
}

/**
 * Get sentiment score for an influencer from database
 */
export async function getInfluencerSentiment(influencerId: string): Promise<{
    score: number | null;
    lastAnalyzed: string | null;
    breakdown: {
        buyingIntent: number;
        positive: number;
        neutral: number;
        negative: number;
    } | null;
}> {
    const supabase = createServiceClient();

    // Get influencer's sentiment score
    const { data: influencer } = await supabase
        .from('influencers')
        .select('sentiment_score, sentiment_analysis_at')
        .eq('id', influencerId)
        .single();

    if (!influencer) {
        return { score: null, lastAnalyzed: null, breakdown: null };
    }

    // Get sentiment breakdown
    const { data: sentiments } = await supabase
        .from('comment_sentiment')
        .select('sentiment')
        .eq('influencer_id', influencerId);

    let breakdown = null;
    if (sentiments && sentiments.length > 0) {
        breakdown = {
            buyingIntent: sentiments.filter(s => s.sentiment === 'buying_intent').length,
            positive: sentiments.filter(s => s.sentiment === 'positive').length,
            neutral: sentiments.filter(s => s.sentiment === 'neutral').length,
            negative: sentiments.filter(s => s.sentiment === 'negative').length
        };
    }

    return {
        score: influencer.sentiment_score,
        lastAnalyzed: influencer.sentiment_analysis_at,
        breakdown
    };
}

/**
 * Check if sentiment analysis is needed (hasn't been run in 7 days)
 */
export function needsSentimentAnalysis(lastAnalyzed: string | null): boolean {
    if (!lastAnalyzed) return true;

    const daysSinceAnalysis = (Date.now() - new Date(lastAnalyzed).getTime()) / (1000 * 60 * 60 * 24);
    return daysSinceAnalysis > 7;
}
