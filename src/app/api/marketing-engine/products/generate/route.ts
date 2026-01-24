// API Route: Generate Product Ideas
// POST /api/marketing-engine/products/generate

import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { aiProductCreator } from '@/lib/marketing-engine/services/product-creator';
import type { ProductGenerationRequest } from '@/lib/marketing-engine/types';

export async function POST(request: NextRequest) {
    try {
        const supabase = await createSupabaseServerClient();

        // TODO: Re-enable authentication once login is set up
        // Check authentication
        // const { data: { user }, error: authError } = await supabase.auth.getUser();
        // if (authError || !user) {
        //     return NextResponse.json(
        //         { success: false, error: { message: 'Unauthorized' } },
        //         { status: 401 }
        //     );
        // }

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
        console.log('[Product Generation] Looking up influencer:', influencerId);
        const { data: influencer, error: influencerError } = await supabase
            .from('influencers')
            .select('*')
            .eq('id', influencerId)
            .single();

        console.log('[Product Generation] Query result:', { influencer: influencer?.username, error: influencerError });

        if (influencerError || !influencer) {
            console.error('[Product Generation] Influencer not found:', { influencerId, error: influencerError });
            return NextResponse.json(
                {
                    success: false,
                    error: {
                        message: `Influencer not found (ID: ${influencerId})`,
                        details: influencerError?.message
                    }
                },
                { status: 404 }
            );
        }

        // Prepare influencer data for AI with much richer context
        const influencerData = {
            username: influencer.username || influencer.name,
            platform: influencer.platform || 'instagram',
            followers: influencer.followers || 0,
            engagement_rate: influencer.engagement_rate || 3.5,
            niche: influencer.niche || (Array.isArray(influencer.niches) ? influencer.niches[0] : 'general'),
            niches: influencer.niches || [],
            bio: influencer.bio || influencer.description,
            // Include recent posts if they exist in the raw data (from Instagram discovery)
            recent_posts: influencer.raw?.recent_posts || [],
            // Include sentiment scores if available
            sentiment_score: influencer.sentiment_score,
            has_commercial_links: influencer.has_commercial_links,
            detected_niches: influencer.raw?.detected_niches || [],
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

        // Save products to database (use admin client to bypass RLS)
        const { createSupabaseAdminClient } = await import('@/lib/supabase/server');
        const adminSupabase = createSupabaseAdminClient();

        const { data: savedProducts, error: saveError } = await adminSupabase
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
