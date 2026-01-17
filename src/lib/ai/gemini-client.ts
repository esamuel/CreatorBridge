/**
 * Centralized Google Gemini AI Client
 * Used for sentiment analysis, voice cloning, and content generation
 */

interface GeminiConfig {
    apiKey: string;
    model?: string;
}

interface GeminiResponse {
    text: string;
    finishReason?: string;
}

export class GeminiClient {
    private apiKey: string;
    private model: string;
    private baseUrl = 'https://generativelanguage.googleapis.com/v1beta';

    constructor(config: GeminiConfig) {
        this.apiKey = config.apiKey;
        this.model = config.model || 'gemini-2.0-flash';
    }

    /**
     * Strip markdown code blocks from JSON responses
     */
    private cleanJsonResponse(text: string): string {
        // Remove ```json and ``` markers if present
        let cleaned = text.trim();
        if (cleaned.startsWith('```json')) {
            cleaned = cleaned.slice(7);
        } else if (cleaned.startsWith('```')) {
            cleaned = cleaned.slice(3);
        }
        if (cleaned.endsWith('```')) {
            cleaned = cleaned.slice(0, -3);
        }
        return cleaned.trim();
    }

    /**
     * Send a text prompt to Gemini and get a response
     */
    async generateContent(prompt: string, options?: {
        temperature?: number;
        maxOutputTokens?: number;
    }): Promise<GeminiResponse> {
        const url = `${this.baseUrl}/models/${this.model}:generateContent?key=${this.apiKey}`;

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: prompt
                    }]
                }],
                generationConfig: {
                    temperature: options?.temperature ?? 0.7,
                    maxOutputTokens: options?.maxOutputTokens ?? 2048,
                }
            })
        });

        if (!response.ok) {
            const error = await response.text();
            throw new Error(`Gemini API error: ${response.status} - ${error}`);
        }

        const data = await response.json();

        if (!data.candidates || data.candidates.length === 0) {
            throw new Error('No response from Gemini');
        }

        const candidate = data.candidates[0];
        const text = candidate.content?.parts?.[0]?.text || '';

        return {
            text,
            finishReason: candidate.finishReason
        };
    }

    /**
     * Analyze sentiment of multiple comments
     */
    async analyzeSentiment(comments: string[]): Promise<Array<{
        comment: string;
        sentiment: 'buying_intent' | 'positive' | 'neutral' | 'negative';
        confidence: number;
    }>> {
        const prompt = `Analyze the sentiment of these social media comments. For each comment, determine:
1. Is it expressing BUYING INTENT (e.g., "Where can I buy?", "I need this!", "Link?")
2. Is it POSITIVE (e.g., "Love this!", "Amazing!")
3. Is it NEUTRAL (e.g., "Interesting", "Cool")
4. Is it NEGATIVE (e.g., "Don't like it", criticism)

Respond ONLY with valid JSON in this exact format:
[
  {"sentiment": "buying_intent", "confidence": 0.95},
  {"sentiment": "positive", "confidence": 0.85},
  ...
]

Comments to analyze:
${comments.map((c, i) => `${i + 1}. "${c}"`).join('\n')}`;

        const response = await this.generateContent(prompt, { temperature: 0.3 });

        try {
            const results = JSON.parse(this.cleanJsonResponse(response.text));
            return comments.map((comment, i) => ({
                comment,
                sentiment: results[i]?.sentiment || 'neutral',
                confidence: results[i]?.confidence || 0.5
            }));
        } catch (error) {
            console.error('Failed to parse sentiment analysis:', error);
            // Return neutral sentiment as fallback
            return comments.map(comment => ({
                comment,
                sentiment: 'neutral' as const,
                confidence: 0.5
            }));
        }
    }

    /**
     * Detect commercial activity from bio/content
     */
    async detectCommercialActivity(text: string): Promise<{
        hasCommercialLinks: boolean;
        activities: Array<{
            type: 'link_in_bio' | 'sponsored_post' | 'affiliate_link' | 'shop_link' | 'paid_partnership';
            evidence: string;
        }>;
    }> {
        const prompt = `Analyze this social media bio/content for commercial activity.

Detect:
- "Link in bio" or similar phrases
- Sponsored content indicators (#ad, #sponsored, #gifted, "paid partnership")
- Affiliate links or shop references
- Any monetization signals

Text to analyze:
"${text}"

Respond ONLY with valid JSON:
{
  "hasCommercialLinks": true/false,
  "activities": [
    {"type": "link_in_bio", "evidence": "exact text/phrase found"},
    ...
  ]
}`;

        const response = await this.generateContent(prompt, { temperature: 0.2 });

        try {
            return JSON.parse(this.cleanJsonResponse(response.text));
        } catch (error) {
            console.error('Failed to parse commercial detection:', error);
            return {
                hasCommercialLinks: false,
                activities: []
            };
        }
    }

    /**
     * Analyze influencer's tone and voice from their content
     */
    async analyzeVoice(contentSamples: string[]): Promise<{
        tone: string;
        vocabulary: string[];
        emojiUsage: string;
        styleNotes: string;
    }> {
        const prompt = `Analyze this influencer's writing style and voice from their posts:

${contentSamples.map((c, i) => `Post ${i + 1}:\n"${c}"\n`).join('\n')}

Identify:
1. Overall tone (casual, professional, humorous, inspirational, etc.)
2. Common vocabulary and phrases they use
3. Emoji usage patterns
4. Any unique style characteristics

Respond ONLY with valid JSON:
{
  "tone": "description of tone",
  "vocabulary": ["common", "phrases", "they", "use"],
  "emojiUsage": "description of emoji patterns",
  "styleNotes": "any unique characteristics"
}`;

        const response = await this.generateContent(prompt, { temperature: 0.5 });

        try {
            return JSON.parse(this.cleanJsonResponse(response.text));
        } catch (error) {
            console.error('Failed to parse voice analysis:', error);
            return {
                tone: 'casual',
                vocabulary: [],
                emojiUsage: 'moderate',
                styleNotes: 'Unable to analyze'
            };
        }
    }
}

// Export a singleton instance
let geminiClient: GeminiClient | null = null;

export function getGeminiClient(): GeminiClient {
    if (!geminiClient) {
        const apiKey = process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY; // Fallback to OpenAI key for now

        if (!apiKey) {
            throw new Error('GEMINI_API_KEY or OPENAI_API_KEY not found in environment variables');
        }

        geminiClient = new GeminiClient({ apiKey });
    }

    return geminiClient;
}
