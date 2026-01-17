// API Route: Generate Content Sequence
// POST /api/marketing-engine/content/generate

import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { aiContentGenerator } from '@/lib/marketing-engine/services/content-generator';
import type { ContentGenerationRequest, SequenceType } from '@/lib/marketing-engine/types';

export async function POST(request: NextRequest) {
    try {
        const supabase = await createSupabaseServerClient();

        // Check authentication
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user) {
            return NextResponse.json(
                { success: false, error: { message: 'Unauthorized' } },
                { status: 401 }
            );
        }

        // Parse request body
        const body = await request.json();
        const {
            productId,
            sequenceType = 'launch',
            durationDays = 14
        } = body;

        if (!productId) {
            return NextResponse.json(
                { success: false, error: { message: 'productId is required' } },
                { status: 400 }
            );
        }

        // Fetch product data
        const { data: product, error: productError } = await supabase
            .from('creator_products')
            .select('*')
            .eq('id', productId)
            .single();

        if (productError || !product) {
            return NextResponse.json(
                { success: false, error: { message: 'Product not found' } },
                { status: 404 }
            );
        }

        // Fetch influencer data
        const { data: influencer, error: influencerError } = await supabase
            .from('influencers')
            .select('*')
            .eq('id', product.influencer_id)
            .single();

        if (influencerError || !influencer) {
            return NextResponse.json(
                { success: false, error: { message: 'Influencer not found' } },
                { status: 404 }
            );
        }

        // Prepare influencer data for AI
        const influencerData = {
            username: influencer.username || influencer.name,
            platform: influencer.platform || 'instagram',
            followers: influencer.followers || 0,
            voice_profile: influencer.voice_profile || null,
        };

        // Generate content sequence using AI
        const generationRequest: ContentGenerationRequest = {
            productId,
            product,
            influencerData,
            sequenceType: sequenceType as SequenceType,
            durationDays,
        };

        const contentSequence = await aiContentGenerator.generateContentSequence(generationRequest);

        // Calculate performance predictions if not provided
        const predictions = contentSequence.predicted_reach_min
            ? {
                predicted_reach_min: contentSequence.predicted_reach_min,
                predicted_reach_max: contentSequence.predicted_reach_max,
                predicted_engagement_rate: contentSequence.predicted_engagement_rate,
                predicted_conversion_rate: contentSequence.predicted_conversion_rate,
            }
            : aiContentGenerator.calculatePerformancePredictions(
                influencerData,
                contentSequence.content_items
            );

        // Save content sequence to database
        const { data: savedSequence, error: saveError } = await supabase
            .from('content_sequences')
            .insert({
                product_id: productId,
                influencer_id: product.influencer_id,
                sequence_type: sequenceType,
                duration_days: durationDays,
                content_items: contentSequence.content_items,
                strategy_overview: contentSequence.strategy_overview,
                ...predictions,
                status: 'draft',
            })
            .select()
            .single();

        if (saveError) {
            console.error('Error saving content sequence:', saveError);
            return NextResponse.json(
                { success: false, error: { message: 'Failed to save content sequence' } },
                { status: 500 }
            );
        }

        return NextResponse.json({
            success: true,
            data: {
                sequence: savedSequence,
                generatedAt: contentSequence.generatedAt,
            },
        });
    } catch (error) {
        console.error('Error in content generation:', error);
        return NextResponse.json(
            {
                success: false,
                error: {
                    message: error instanceof Error ? error.message : 'Internal server error'
                }
            },
            { status: 500 }
        );
    }
}
