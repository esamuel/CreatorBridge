// API Route: Get Content Sequences
// GET /api/marketing-engine/content/sequences

import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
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

        // Get query parameters
        const { searchParams } = new URL(request.url);
        const productId = searchParams.get('productId');
        const influencerId = searchParams.get('influencerId');
        const status = searchParams.get('status');
        const sequenceId = searchParams.get('sequenceId');

        // Build query
        let query = supabase
            .from('content_sequences')
            .select(`
        *,
        creator_products (
          id,
          product_name,
          product_type,
          product_outline,
          product_description
        ),
        influencers (
          id,
          full_name,
          username,
          avatar_url,
          platform,
          followers
        )
      `)
            .order('created_at', { ascending: false });

        // Apply filters
        if (sequenceId) {
            query = query.eq('id', sequenceId);
        }

        if (productId) {
            query = query.eq('product_id', productId);
        }

        if (influencerId) {
            query = query.eq('influencer_id', influencerId);
        }

        if (status) {
            query = query.eq('status', status);
        }

        const { data: sequences, error } = await query;

        if (error) {
            console.error('Error fetching content sequences:', error);
            return NextResponse.json(
                { success: false, error: { message: 'Failed to fetch content sequences' } },
                { status: 500 }
            );
        }

        // If sequenceId was provided, return single sequence
        if (sequenceId) {
            const sequence = sequences?.[0] || null;
            if (!sequence) {
                return NextResponse.json(
                    { success: false, error: { message: 'Content sequence not found' } },
                    { status: 404 }
                );
            }
            return NextResponse.json({
                success: true,
                data: { sequence },
            });
        }

        // Return all sequences
        return NextResponse.json({
            success: true,
            data: { sequences },
        });
    } catch (error) {
        console.error('Error in content sequences fetch:', error);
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
