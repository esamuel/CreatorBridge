/**
 * Voice & Tone Analyzer
 * Analyzes an influencer's writing style and creates a voice profile
 */

import { getGeminiClient } from '../ai/gemini-client';
import { getServiceClient } from '../supabase/service-client';

export interface VoiceProfile {
    influencerId: string;
    tone: string;
    vocabulary: string[];
    emojiUsage: string;
    styleNotes: string;
    samplePosts: string[];
    analyzedAt: string;
}

/**
 * Analyze an influencer's voice from their past posts
 */
export async function analyzeInfluencerVoice(
    influencerId: string,
    samplePosts: string[]
): Promise<VoiceProfile> {
    const gemini = getGeminiClient();
    const supabase = getServiceClient();

    // Use Gemini to analyze the voice
    const analysis = await gemini.analyzeVoice(samplePosts);

    const voiceProfile: VoiceProfile = {
        influencerId,
        tone: analysis.tone,
        vocabulary: analysis.vocabulary,
        emojiUsage: analysis.emojiUsage,
        styleNotes: analysis.styleNotes,
        samplePosts,
        analyzedAt: new Date().toISOString()
    };

    // Store in database
    await supabase
        .from('influencer_voice_profiles')
        .upsert({
            influencer_id: influencerId,
            tone: voiceProfile.tone,
            vocabulary: voiceProfile.vocabulary,
            emoji_usage: voiceProfile.emojiUsage,
            style_notes: voiceProfile.styleNotes,
            sample_posts: voiceProfile.samplePosts,
            analyzed_at: voiceProfile.analyzedAt
        });

    return voiceProfile;
}

/**
 * Get existing voice profile or analyze if not exists
 */
export async function getOrCreateVoiceProfile(
    influencerId: string,
    samplePosts?: string[]
): Promise<VoiceProfile | null> {
    const supabase = getServiceClient();

    // Try to get existing profile
    const { data: existing } = await supabase
        .from('influencer_voice_profiles')
        .select('*')
        .eq('influencer_id', influencerId)
        .single();

    if (existing) {
        return {
            influencerId: existing.influencer_id,
            tone: existing.tone,
            vocabulary: existing.vocabulary,
            emojiUsage: existing.emoji_usage,
            styleNotes: existing.style_notes,
            samplePosts: existing.sample_posts,
            analyzedAt: existing.analyzed_at
        };
    }

    // If no profile and no sample posts provided, return null
    if (!samplePosts || samplePosts.length === 0) {
        return null;
    }

    // Create new profile
    return await analyzeInfluencerVoice(influencerId, samplePosts);
}

/**
 * Generate content in the influencer's voice
 */
export async function generateInVoice(
    voiceProfile: VoiceProfile,
    prompt: string,
    context?: string
): Promise<string> {
    const gemini = getGeminiClient();

    const voicePrompt = `You are writing as an influencer with the following characteristics:

Tone: ${voiceProfile.tone}
Common Phrases: ${voiceProfile.vocabulary.slice(0, 10).join(', ')}
Emoji Usage: ${voiceProfile.emojiUsage}
Style Notes: ${voiceProfile.styleNotes}

Sample posts from this influencer:
${voiceProfile.samplePosts.slice(0, 3).map((p, i) => `${i + 1}. "${p}"`).join('\n')}

${context ? `Context: ${context}\n` : ''}

Now write the following in this exact voice and style:
${prompt}

Important:
- Match the tone and vocabulary exactly
- Use emojis in the same pattern
- Keep the same level of formality/casualness
- Sound authentic and natural
- Don't mention that you're copying a style

Write ONLY the content, nothing else:`;

    const response = await gemini.generateContent(voicePrompt, {
        temperature: 0.8, // Higher temperature for more creative, natural output
        maxOutputTokens: 500
    });

    return response.text.trim();
}

/**
 * Validate if generated content matches the voice profile
 */
export async function validateVoiceMatch(
    voiceProfile: VoiceProfile,
    generatedContent: string
): Promise<{
    isMatch: boolean;
    score: number;
    feedback: string;
}> {
    const gemini = getGeminiClient();

    const validationPrompt = `Compare this generated content to the influencer's voice profile:

Voice Profile:
- Tone: ${voiceProfile.tone}
- Common Phrases: ${voiceProfile.vocabulary.slice(0, 10).join(', ')}
- Emoji Usage: ${voiceProfile.emojiUsage}
- Style: ${voiceProfile.styleNotes}

Sample Posts:
${voiceProfile.samplePosts.slice(0, 2).map((p, i) => `${i + 1}. "${p}"`).join('\n')}

Generated Content:
"${generatedContent}"

Rate how well the generated content matches the voice profile on a scale of 0-100.

Respond ONLY with valid JSON:
{
  "score": 85,
  "feedback": "Matches tone well but could use more emojis",
  "isMatch": true
}`;

    const response = await gemini.generateContent(validationPrompt, {
        temperature: 0.3
    });

    try {
        const result = JSON.parse(gemini['cleanJsonResponse'](response.text));
        return {
            isMatch: result.score >= 70, // 70% threshold
            score: result.score,
            feedback: result.feedback
        };
    } catch (error) {
        console.error('Failed to parse voice validation:', error);
        return {
            isMatch: false,
            score: 0,
            feedback: 'Failed to validate voice match'
        };
    }
}

/**
 * Get sample posts for an influencer (mock for now - would fetch from platform API)
 */
export async function getSamplePosts(influencerId: string): Promise<string[]> {
    // TODO: In production, fetch real posts from Instagram/TikTok API
    // For now, return mock data
    return [
        "OMG you guys!! 😍 Just tried this new thing and I'm OBSESSED! Can't wait to share more tomorrow 💕",
        "Real talk... I've been struggling with this for MONTHS. But I think I finally found something that works? 🤔",
        "Y'all asked for it, so here it is! My honest review 👀 Swipe for the full story ➡️",
        "Not sponsored (yet lol) but seriously loving this! Link in bio if you want to check it out 💫",
        "Update: It's been a week and WOW. The difference is insane! Before/after coming soon 🔥"
    ];
}
