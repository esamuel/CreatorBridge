// API Route: Generate Product Ideas
// POST /api/marketing-engine/products/generate

import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { aiProductCreator } from '@/lib/marketing-engine/services/product-creator';
import type { ProductGenerationRequest } from '@/lib/marketing-engine/types';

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
        const { influencerId, numberOfIdeas = 3 } = body;

        if (!influencerId) {
            return NextResponse.json(
                { success: false, error: { message: 'influencerId is required' } },
                { status: 400 }
            );
        }

        // Fetch influencer data
        const { data: influencer, error: influencerError } = await supabase
            .from('influencers')
            .select('*')
            .eq('id', influencerId)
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
            engagement_rate: influencer.engagement_rate || 3.5,
            niche: influencer.niche || 'general',
            bio: influencer.bio || influencer.description,
        };

        // Generate product ideas using AI
        const generationRequest: ProductGenerationRequest = {
            influencerId,
            influencerData,
            numberOfIdeas,
        };

        const productIdeas = await aiProductCreator.generateProductIdeas(generationRequest);

        // Save products to database
        const productsToInsert = productIdeas.products.map((product) => ({
            influencer_id: influencerId,
            product_name: product.product_name,
            product_type: product.product_type,
            product_description: product.product_description,
            product_outline: product.product_outline,
            audience_analysis: product.audience_analysis,
            confidence_score: product.confidence_score,
            revenue_projection_min: product.revenue_projection_min,
            revenue_projection_max: product.revenue_projection_max,
            pricing_tiers: product.pricing_tiers,
            status: 'draft',
        }));

        const { data: savedProducts, error: saveError } = await supabase
            .from('creator_products')
            .insert(productsToInsert)
            .select();

        if (saveError) {
            console.error('Error saving products:', saveError);
            return NextResponse.json(
                { success: false, error: { message: 'Failed to save products' } },
                { status: 500 }
            );
        }

        return NextResponse.json({
            success: true,
            data: {
                products: savedProducts,
                generatedAt: productIdeas.generatedAt,
            },
        });
    } catch (error) {
        console.error('Error in product generation:', error);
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
