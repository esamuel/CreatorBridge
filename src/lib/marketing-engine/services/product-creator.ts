// AI Product Creator Service
// Analyzes influencer audience and generates product ideas

import { GoogleGenerativeAI } from '@google/generative-ai';
import type {
  ProductGenerationRequest,
  ProductGenerationResponse,
  ProductType,
  AudienceAnalysis,
  ProductOutline,
  PricingTier,
} from '@/lib/marketing-engine/types';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export class AIProductCreator {
  private model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

  /**
   * Generate product ideas for an influencer based on their audience
   */
  async generateProductIdeas(request: ProductGenerationRequest): Promise<ProductGenerationResponse> {
    const { influencerData, numberOfIdeas = 3 } = request;

    const prompt = this.buildProductGenerationPrompt(influencerData, numberOfIdeas);

    try {
      const result = await this.model.generateContent(prompt);
      const response = result.response.text();

      // Parse the JSON response
      const parsedResponse = this.parseProductResponse(response);

      return {
        products: parsedResponse,
        generatedAt: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Error generating product ideas:', error);
      throw new Error('Failed to generate product ideas');
    }
  }

  /**
   * Build the prompt for product generation
   */
  private buildProductGenerationPrompt(influencerData: any, numberOfIdeas: number): string {
    const recentPostsText = influencerData.recent_posts?.length > 0
      ? `RECENT CONTENT (Last 10 posts):\n${influencerData.recent_posts.map((p: any) => `- ${p.caption}`).join('\n')}`
      : 'No recent content data available.';

    const nichesText = influencerData.niches?.length > 0
      ? `NICHES: ${influencerData.niches.join(', ')}`
      : `NICHE: ${influencerData.niche}`;

    const sentimentText = influencerData.sentiment_score
      ? `AUDIENCE SENTIMENT: ${influencerData.sentiment_score * 100}% Positive/Buying Intent.`
      : '';

    return `You are an expert product strategist for influencers. Analyze this influencer's data and generate ${numberOfIdeas} highly tailored digital product ideas.

INFLUENCER PROFILE:
- Username: @${influencerData.username}
- Platform: ${influencerData.platform}
- Bio: ${influencerData.bio || 'Not provided'}
- ${nichesText}
- Follower Count: ${influencerData.followers?.toLocaleString()}
- Engagement Rate: ${influencerData.engagement_rate}%
- ${sentimentText}
- Commercial Activity: ${influencerData.has_commercial_links ? 'Currently promoting other products/links' : 'No existing commercial links found (New opportunity!)'}

${recentPostsText}

TASK:
Generate ${numberOfIdeas} product ideas that:
1. Are perfectly aligned with their audience's needs and pain points as evidenced by their BIOS and CONTENT.
2. Leverage the influencer's expertise and authority.
3. Have high revenue potential (realistic projections).
4. Are feasible to create and launch within 30-60 days.
5. Stand out from competition in the specific niche.

For each product idea, provide:

1. **Product Name**: Catchy, benefit-driven name
2. **Product Type**: Choose from: digital_course, ebook, coaching, membership, physical_product, workshop, template_pack, community_access
3. **Product Description**: 2-3 sentences explaining what it is and why it's valuable
4. **Product Outline**: Detailed structure with modules/chapters and deliverables
5. **Audience Analysis**: Deep dive into target demographic, pain points, desires, budget range, and competition analysis
6. **Confidence Score**: 0-100 score on product-market fit
7. **Revenue Projection**: Realistic min and max revenue for first 30 days
8. **Pricing Tiers**: 2-3 pricing options with features

CRITICAL REQUIREMENTS:
- Be specific and actionable (not generic)
- Base recommendations on actual audience behavior patterns
- Include concrete revenue projections with reasoning
- Identify unique angles that differentiate from competitors
- Focus on products that can be created quickly but deliver high value

OUTPUT FORMAT:
Return ONLY a valid JSON array with this exact structure (no markdown, no code blocks):

[
  {
    "product_name": "28-Day Home Workout Program",
    "product_type": "digital_course",
    "product_description": "A comprehensive home workout program designed for busy professionals who want to get fit without a gym membership.",
    "product_outline": {
      "modules": [
        {
          "name": "Foundation Week (Days 1-7)",
          "description": "Equipment-free basics and form fundamentals",
          "duration": "7 days",
          "items": ["Equipment-free basics", "Form fundamentals", "15-min daily routines"]
        }
      ],
      "deliverables": ["28 video workouts (15-30 min each)", "Printable workout calendar", "Progress tracking spreadsheet"],
      "bonuses": ["Private community access", "Weekly check-in calls"],
      "timeline": "28 days"
    },
    "audience_analysis": {
      "targetDemographic": {
        "ageRange": "25-35",
        "gender": "Women",
        "location": "Urban areas",
        "interests": ["Fitness", "Wellness", "Work-life balance"]
      },
      "painPoints": ["No time for gym", "Intimidated by gym environment", "Need flexible workout schedule"],
      "desires": ["Tone up at home", "Build confidence", "Sustainable fitness routine"],
      "budgetRange": {
        "min": 47,
        "max": 97
      },
      "competitionAnalysis": {
        "marketGap": "Beginner-friendly home workouts for busy professionals",
        "yourAdvantage": "Authentic voice and relatable transformation story",
        "differentiation": "Community-focused with accountability features"
      }
    },
    "confidence_score": 94,
    "revenue_projection_min": 45000,
    "revenue_projection_max": 65000,
    "pricing_tiers": [
      {
        "name": "Early Bird",
        "price": 47,
        "description": "First 100 customers only",
        "features": ["28 video workouts", "Workout calendar", "Progress tracker"],
        "recommended": false
      },
      {
        "name": "Standard",
        "price": 67,
        "description": "Full program access",
        "features": ["28 video workouts", "Workout calendar", "Progress tracker", "Community access"],
        "recommended": true
      },
      {
        "name": "VIP + Coaching",
        "price": 147,
        "description": "Premium tier with personal support",
        "features": ["Everything in Standard", "Weekly 1-on-1 coaching calls", "Custom meal plan", "Priority support"],
        "recommended": false
      }
    ]
  }
]

Generate ${numberOfIdeas} products following this exact structure. Be creative, specific, and data-driven.`;
  }

  /**
   * Parse the AI response into structured product data
   */
  private parseProductResponse(response: string): any[] {
    try {
      // Remove markdown code blocks if present
      let cleanedResponse = response.trim();
      if (cleanedResponse.startsWith('```json')) {
        cleanedResponse = cleanedResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '');
      } else if (cleanedResponse.startsWith('```')) {
        cleanedResponse = cleanedResponse.replace(/```\n?/g, '');
      }

      const products = JSON.parse(cleanedResponse);

      if (!Array.isArray(products)) {
        throw new Error('Response is not an array');
      }

      return products;
    } catch (error) {
      console.error('Error parsing product response:', error);
      console.error('Raw response:', response);
      throw new Error('Failed to parse AI response');
    }
  }

  /**
   * Analyze audience for a specific influencer
   */
  async analyzeAudience(influencerData: any): Promise<AudienceAnalysis> {
    const prompt = `Analyze this influencer's audience and provide detailed insights.

INFLUENCER DATA:
- Username: @${influencerData.username}
- Platform: ${influencerData.platform}
- Followers: ${influencerData.followers?.toLocaleString()}
- Engagement Rate: ${influencerData.engagement_rate}%
- Niche: ${influencerData.niche}
- Bio: ${influencerData.bio || 'Not provided'}

Provide a detailed audience analysis in JSON format:

{
  "targetDemographic": {
    "ageRange": "25-35",
    "gender": "Women",
    "location": "Urban areas, USA",
    "interests": ["Fitness", "Wellness", "Healthy lifestyle"]
  },
  "painPoints": [
    "No time for gym",
    "Struggle with consistency",
    "Need motivation and accountability"
  ],
  "desires": [
    "Get fit at home",
    "Build sustainable habits",
    "Feel confident in their body"
  ],
  "budgetRange": {
    "min": 47,
    "max": 147
  },
  "competitionAnalysis": {
    "marketGap": "Beginner-friendly, time-efficient workouts",
    "yourAdvantage": "Authentic, relatable personality",
    "differentiation": "Community-driven approach"
  }
}

Return ONLY valid JSON, no markdown.`;

    try {
      const result = await this.model.generateContent(prompt);
      const response = result.response.text();

      let cleanedResponse = response.trim();
      if (cleanedResponse.startsWith('```json')) {
        cleanedResponse = cleanedResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '');
      } else if (cleanedResponse.startsWith('```')) {
        cleanedResponse = cleanedResponse.replace(/```\n?/g, '');
      }

      return JSON.parse(cleanedResponse);
    } catch (error) {
      console.error('Error analyzing audience:', error);
      throw new Error('Failed to analyze audience');
    }
  }

  /**
   * Refine a product idea based on feedback
   */
  async refineProduct(
    originalProduct: any,
    feedback: string,
    influencerData: any
  ): Promise<any> {
    const prompt = `You are refining a product idea based on user feedback.

ORIGINAL PRODUCT:
${JSON.stringify(originalProduct, null, 2)}

USER FEEDBACK:
${feedback}

INFLUENCER CONTEXT:
- Username: @${influencerData.username}
- Niche: ${influencerData.niche}
- Followers: ${influencerData.followers?.toLocaleString()}

TASK:
Update the product based on the feedback while maintaining the same JSON structure. Make specific, meaningful improvements that address the feedback.

Return ONLY the updated product as valid JSON (same structure as original), no markdown.`;

    try {
      const result = await this.model.generateContent(prompt);
      const response = result.response.text();

      let cleanedResponse = response.trim();
      if (cleanedResponse.startsWith('```json')) {
        cleanedResponse = cleanedResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '');
      } else if (cleanedResponse.startsWith('```')) {
        cleanedResponse = cleanedResponse.replace(/```\n?/g, '');
      }

      return JSON.parse(cleanedResponse);
    } catch (error) {
      console.error('Error refining product:', error);
      throw new Error('Failed to refine product');
    }
  }
}

// Export singleton instance
export const aiProductCreator = new AIProductCreator();
