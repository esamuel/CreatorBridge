/**
 * Story Arc Generator
 * Creates 7-day narrative arcs that build trust before product promotion
 */

import { getGeminiClient } from '../ai/gemini-client';
import { getServiceClient } from '../supabase/service-client';
import type { VoiceProfile } from './voice-analyzer';
import { generateInVoice } from './voice-analyzer';

export interface Product {
    id: string;
    name: string;
    description: string;
    category: string;
    affiliateLink: string;
}

export interface StoryArc {
    id: string;
    influencerId: string;
    productId: string;
    title: string;
    theme: string;
    status: 'draft' | 'approved' | 'scheduled' | 'published';
    posts: StoryPost[];
    createdAt: string;
}

export interface StoryPost {
    dayNumber: number;
    content: string;
    caption?: string;
    platform: string;
    scheduledAt?: string;
}

/**
 * Story arc themes and their narrative structures
 */
const STORY_THEMES = {
    transformation: {
        name: 'Personal Transformation',
        structure: [
            { day: 1, focus: 'problem_introduction', goal: 'Establish relatability' },
            { day: 2, focus: 'struggle_deepens', goal: 'Build emotional connection' },
            { day: 3, focus: 'discovery_moment', goal: 'Create curiosity' },
            { day: 4, focus: 'trying_solution', goal: 'Show authenticity' },
            { day: 5, focus: 'product_reveal', goal: 'Natural introduction' },
            { day: 6, focus: 'results_proof', goal: 'Demonstrate value' },
            { day: 7, focus: 'call_to_action', goal: 'Convert with urgency' }
        ]
    },
    discovery: {
        name: 'Discovery Journey',
        structure: [
            { day: 1, focus: 'curiosity_spark', goal: 'Hook attention' },
            { day: 2, focus: 'research_phase', goal: 'Show due diligence' },
            { day: 3, focus: 'skepticism', goal: 'Address doubts' },
            { day: 4, focus: 'first_try', goal: 'Build anticipation' },
            { day: 5, focus: 'product_details', goal: 'Educate audience' },
            { day: 6, focus: 'ongoing_results', goal: 'Prove consistency' },
            { day: 7, focus: 'recommendation', goal: 'Share the find' }
        ]
    },
    lifestyle: {
        name: 'Lifestyle Integration',
        structure: [
            { day: 1, focus: 'daily_routine', goal: 'Show authenticity' },
            { day: 2, focus: 'pain_point', goal: 'Identify need' },
            { day: 3, focus: 'seeking_solution', goal: 'Relate to audience' },
            { day: 4, focus: 'testing_phase', goal: 'Document journey' },
            { day: 5, focus: 'product_fit', goal: 'Natural placement' },
            { day: 6, focus: 'lifestyle_change', goal: 'Show impact' },
            { day: 7, focus: 'sharing_love', goal: 'Authentic recommendation' }
        ]
    }
};

/**
 * Generate a complete 7-day story arc
 */
export async function generateStoryArc(
    influencerId: string,
    product: Product,
    voiceProfile: VoiceProfile,
    theme: keyof typeof STORY_THEMES = 'transformation'
): Promise<StoryArc> {
    const supabase = getServiceClient();
    const storyTheme = STORY_THEMES[theme];

    // Generate all 7 posts
    const posts: StoryPost[] = [];

    for (const day of storyTheme.structure) {
        const content = await generateDayContent(
            day.dayNumber,
            day.focus,
            product,
            voiceProfile,
            theme
        );

        posts.push({
            dayNumber: day.dayNumber,
            content,
            platform: 'instagram', // Default to Instagram Stories
            caption: day.goal
        });
    }

    // Create story arc in database
    const { data: arc, error } = await supabase
        .from('story_arcs')
        .insert({
            influencer_id: influencerId,
            product_id: product.id,
            title: `${product.name} - ${storyTheme.name}`,
            theme,
            status: 'draft',
            created_by: 'ai'
        })
        .select()
        .single();

    if (error || !arc) {
        throw new Error('Failed to create story arc');
    }

    // Insert all posts
    const postInserts = posts.map(post => ({
        story_arc_id: arc.id,
        day_number: post.dayNumber,
        content: post.content,
        caption: post.caption,
        platform: post.platform
    }));

    await supabase.from('story_arc_posts').insert(postInserts);

    return {
        id: arc.id,
        influencerId,
        productId: product.id,
        title: arc.title,
        theme: arc.theme,
        status: arc.status,
        posts,
        createdAt: arc.created_at
    };
}

/**
 * Generate content for a specific day
 */
async function generateDayContent(
    dayNumber: number,
    focus: string,
    product: Product,
    voiceProfile: VoiceProfile,
    theme: string
): Promise<string> {
    const prompts: Record<string, string> = {
        // Day 1 prompts
        problem_introduction: `Write a relatable Instagram story about struggling with ${product.category}. Share a personal problem that ${product.name} could solve, but DON'T mention the product yet. Keep it authentic and vulnerable.`,

        curiosity_spark: `Write an Instagram story teasing that you discovered something interesting about ${product.category}. Create curiosity without revealing what it is yet.`,

        daily_routine: `Write an Instagram story showing your daily routine related to ${product.category}. Make it feel authentic and relatable.`,

        // Day 2 prompts
        struggle_deepens: `Write an Instagram story continuing yesterday's struggle. Show that the problem is real and affecting your life. Still no product mention.`,

        research_phase: `Write an Instagram story about researching solutions for ${product.category}. Show you're being thoughtful and not impulsive.`,

        pain_point: `Write an Instagram story highlighting a specific pain point in your ${product.category} routine that needs solving.`,

        // Day 3 prompts
        discovery_moment: `Write an Instagram story about stumbling upon ${product.name}. Show initial skepticism but curiosity. Mention the product name naturally.`,

        skepticism: `Write an Instagram story expressing doubts about ${product.name}. Address common concerns your audience might have.`,

        seeking_solution: `Write an Instagram story about actively looking for a solution to your ${product.category} problem.`,

        // Day 4 prompts
        trying_solution: `Write an Instagram story about trying ${product.name} for the first time. Share honest first impressions.`,

        first_try: `Write an Instagram story documenting your first experience with ${product.name}. Be authentic about expectations.`,

        testing_phase: `Write an Instagram story showing you testing ${product.name} in your routine.`,

        // Day 5 prompts
        product_reveal: `Write an Instagram story fully introducing ${product.name}. Explain what it is, why you chose it, and what makes it different. ${product.description}`,

        product_details: `Write an Instagram story sharing specific details about ${product.name} that impressed you. ${product.description}`,

        product_fit: `Write an Instagram story showing how ${product.name} fits into your lifestyle naturally.`,

        // Day 6 prompts
        results_proof: `Write an Instagram story sharing results after using ${product.name}. Be specific about changes you've noticed. Mention you'll share a link tomorrow.`,

        ongoing_results: `Write an Instagram story updating on your continued experience with ${product.name}. Show consistency.`,

        lifestyle_change: `Write an Instagram story showing how ${product.name} has impacted your daily routine.`,

        // Day 7 prompts
        call_to_action: `Write an Instagram story with a call-to-action for ${product.name}. Mention the link in bio, any special offer, and create gentle urgency. Be authentic, not pushy.`,

        recommendation: `Write an Instagram story recommending ${product.name} to your followers. Share the affiliate link naturally.`,

        sharing_love: `Write an Instagram story sharing why you love ${product.name} and want your followers to try it.`
    };

    const prompt = prompts[focus] || prompts.problem_introduction;

    return await generateInVoice(
        voiceProfile,
        prompt,
        `This is day ${dayNumber} of a 7-day story arc. Theme: ${theme}`
    );
}

/**
 * Get recommended products for an influencer
 */
export async function getProductRecommendations(
    influencerId: string,
    limit: number = 5
): Promise<Array<Product & { compatibilityScore: number; reasoning: string }>> {
    const supabase = getServiceClient();

    const { data: recommendations } = await supabase
        .from('product_recommendations')
        .select(`
      compatibility_score,
      reasoning,
      products (
        id,
        name,
        description,
        category,
        affiliate_link
      )
    `)
        .eq('influencer_id', influencerId)
        .order('compatibility_score', { ascending: false })
        .limit(limit);

    if (!recommendations) return [];

    return recommendations.map(rec => ({
        id: rec.products.id,
        name: rec.products.name,
        description: rec.products.description,
        category: rec.products.category,
        affiliateLink: rec.products.affiliate_link,
        compatibilityScore: rec.compatibility_score,
        reasoning: rec.reasoning
    }));
}

/**
 * Match products to influencer based on niche and audience
 */
export async function matchProductsToInfluencer(
    influencerId: string
): Promise<void> {
    const supabase = getServiceClient();
    const gemini = getGeminiClient();

    // Get influencer data
    const { data: influencer } = await supabase
        .from('influencers')
        .select('niches, bio, followers, engagement_rate')
        .eq('id', influencerId)
        .single();

    if (!influencer) return;

    // Get all active products
    const { data: products } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true);

    if (!products) return;

    // Use AI to match products
    for (const product of products) {
        const matchPrompt = `Analyze if this product is a good match for this influencer:

Influencer:
- Niches: ${influencer.niches?.join(', ') || 'general'}
- Bio: ${influencer.bio || 'N/A'}
- Followers: ${influencer.followers}
- Engagement: ${influencer.engagement_rate}%

Product:
- Name: ${product.name}
- Category: ${product.category}
- Description: ${product.description}
- Target Audience: ${JSON.stringify(product.target_audience)}

Rate compatibility from 0-1 and explain why.

Respond ONLY with valid JSON:
{
  "score": 0.85,
  "reasoning": "Great match because..."
}`;

        try {
            const response = await gemini.generateContent(matchPrompt, { temperature: 0.3 });
            const result = JSON.parse(gemini['cleanJsonResponse'](response.text));

            // Only store if compatibility is above 0.5
            if (result.score >= 0.5) {
                await supabase
                    .from('product_recommendations')
                    .upsert({
                        influencer_id: influencerId,
                        product_id: product.id,
                        compatibility_score: result.score,
                        reasoning: result.reasoning
                    });
            }
        } catch (error) {
            console.error(`Failed to match product ${product.id}:`, error);
        }
    }
}
