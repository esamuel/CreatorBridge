/**
 * API Route: Generate Story Arc
 * POST /api/content/generate-arc
 */

import { NextRequest, NextResponse } from 'next/server';
import { generateStoryArc, matchProductsToInfluencer, getProductRecommendations } from '@/lib/content/story-arc-generator';
import { getOrCreateVoiceProfile, getSamplePosts } from '@/lib/content/voice-analyzer';
import { getServiceClient } from '@/lib/supabase/service-client';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { influencerId, productId, theme = 'transformation' } = body;

        if (!influencerId) {
            return NextResponse.json(
                { error: 'influencerId is required' },
                { status: 400 }
            );
        }

        // Get or create voice profile
        const samplePosts = await getSamplePosts(influencerId);
        const voiceProfile = await getOrCreateVoiceProfile(influencerId, samplePosts);

        if (!voiceProfile) {
            return NextResponse.json(
                { error: 'Failed to create voice profile' },
                { status: 500 }
            );
        }

        // Get product
        const supabase = getServiceClient();
        let product;

        if (productId) {
            const { data } = await supabase
                .from('products')
                .select('*')
                .eq('id', productId)
                .single();
            product = data;
        } else {
            // Get best matching product
            const recommendations = await getProductRecommendations(influencerId, 1);
            if (recommendations.length === 0) {
                // Match products first
                await matchProductsToInfluencer(influencerId);
                const newRecs = await getProductRecommendations(influencerId, 1);
                product = newRecs[0];
            } else {
                product = recommendations[0];
            }
        }

        if (!product) {
            return NextResponse.json(
                { error: 'No suitable product found' },
                { status: 404 }
            );
        }

        // Generate story arc
        const storyArc = await generateStoryArc(
            influencerId,
            {
                id: product.id,
                name: product.name,
                description: product.description,
                category: product.category,
                affiliateLink: product.affiliate_link || product.affiliateLink
            },
            voiceProfile,
            theme
        );

        return NextResponse.json({
            success: true,
            storyArc
        });
    } catch (error) {
        console.error('Story arc generation error:', error);
        return NextResponse.json(
            { error: 'Failed to generate story arc', details: error instanceof Error ? error.message : 'Unknown error' },
            { status: 500 }
        );
    }
}
