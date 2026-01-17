import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

// POST /api/outreach/generate-email - Generate personalized email using AI
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { influencer_id, campaign_id, brand_info, tone = "professional" } = body;

        if (!influencer_id) {
            return NextResponse.json(
                { error: "influencer_id is required" },
                { status: 400 }
            );
        }

        const supabase = createSupabaseAdminClient();

        // Fetch influencer data
        const { data: influencer, error: influencerError } = await supabase
            .from("influencers")
            .select("*")
            .eq("id", influencer_id)
            .single();

        if (influencerError || !influencer) {
            return NextResponse.json(
                { error: "Influencer not found" },
                { status: 404 }
            );
        }

        // Fetch campaign data if provided
        let campaign = null;
        if (campaign_id) {
            const { data: campaignData } = await supabase
                .from("outreach_campaigns")
                .select("*")
                .eq("id", campaign_id)
                .single();
            campaign = campaignData;
        }

        // Generate email using AI
        const emailContent = await generateEmailWithAI({
            influencer,
            campaign,
            brand_info,
            tone,
        });

        return NextResponse.json({ data: emailContent });
    } catch (err) {
        console.error("Email generation error:", err);
        return NextResponse.json(
            { error: "Failed to generate email" },
            { status: 500 }
        );
    }
}

// AI Email Generation Function
async function generateEmailWithAI({
    influencer,
    campaign,
    brand_info,
    tone,
}: {
    influencer: any;
    campaign: any;
    brand_info?: string;
    tone: string;
}) {
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
        // Fallback to template-based generation if no API key
        return generateTemplateEmail({ influencer, campaign, brand_info });
    }

    try {
        const prompt = `You are an expert influencer marketing outreach specialist. Generate a personalized, engaging email to reach out to an influencer for a collaboration.

Influencer Details:
- Name: ${influencer.full_name || influencer.username}
- Platform: ${influencer.platform}
- Followers: ${influencer.followers?.toLocaleString() || "N/A"}
- Niche: ${influencer.niches?.join(", ") || "General"}
- Bio: ${influencer.bio || "N/A"}

${campaign ? `Campaign: ${campaign.name}\nGoal: ${campaign.goal || "Collaboration"}` : ""}
${brand_info ? `Brand Info: ${brand_info}` : ""}

Tone: ${tone}

Generate a professional outreach email with:
1. A compelling subject line
2. Personalized greeting
3. Brief introduction showing you know their work
4. Clear collaboration proposal
5. Call to action
6. Professional sign-off

Return ONLY a JSON object with this structure:
{
  "subject": "email subject line",
  "body": "email body with \\n for line breaks"
}`;

        const response = await fetch("https://api.openai.com/v1/chat/completions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
                model: "gpt-4o-mini",
                messages: [
                    {
                        role: "system",
                        content: "You are an expert email copywriter specializing in influencer outreach. Always respond with valid JSON only.",
                    },
                    {
                        role: "user",
                        content: prompt,
                    },
                ],
                temperature: 0.7,
                max_tokens: 500,
            }),
        });

        if (!response.ok) {
            throw new Error(`OpenAI API error: ${response.statusText}`);
        }

        const data = await response.json();
        const content = data.choices[0]?.message?.content;

        if (!content) {
            throw new Error("No content in OpenAI response");
        }

        // Parse JSON response
        const emailContent = JSON.parse(content);
        return emailContent;
    } catch (error) {
        console.error("OpenAI generation failed, using template:", error);
        // Fallback to template
        return generateTemplateEmail({ influencer, campaign, brand_info });
    }
}

// Template-based fallback
function generateTemplateEmail({
    influencer,
    campaign,
    brand_info,
}: {
    influencer: any;
    campaign: any;
    brand_info?: string;
}) {
    const name = influencer.full_name || influencer.username;
    const niche = influencer.niches?.[0] || "content creation";

    const subject = `Collaboration Opportunity with ${brand_info || "Our Brand"}`;

    const body = `Hi ${name},

I hope this email finds you well! I've been following your ${influencer.platform} content and I'm really impressed by your work in ${niche}.

${campaign ? `We're running a campaign called "${campaign.name}" and` : "We"} would love to explore a potential collaboration with you. Your authentic voice and engaged audience of ${influencer.followers?.toLocaleString() || "your followers"} align perfectly with what we're looking for.

Would you be interested in discussing this further? I'd love to share more details about the collaboration and hear your thoughts.

Looking forward to connecting!

Best regards`;

    return { subject, body };
}
