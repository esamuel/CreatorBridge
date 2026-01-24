// API Route: Get/Update Single Content Sequence
// GET/PATCH /api/marketing-engine/content/sequences/[id]

import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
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

        const { data: sequence, error } = await supabase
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
          profile_picture_url,
          platform,
          followers,
          voice_profile
        )
      `)
            .eq('id', (await params).id)
            .single();

        if (error || !sequence) {
            return NextResponse.json(
                { success: false, error: { message: 'Content sequence not found' } },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            data: { sequence },
        });
    } catch (error) {
        console.error('Error fetching content sequence:', error);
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

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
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

        const updates = await request.json();

        // Validate allowed fields
        const allowedFields = [
            'content_items',
            'strategy_overview',
            'status',
            'predicted_reach_min',
            'predicted_reach_max',
            'predicted_engagement_rate',
            'predicted_conversion_rate',
        ];

        const filteredUpdates = Object.keys(updates)
            .filter(key => allowedFields.includes(key))
            .reduce((obj, key) => {
                obj[key] = updates[key];
                return obj;
            }, {} as any);

        if (Object.keys(filteredUpdates).length === 0) {
            return NextResponse.json(
                { success: false, error: { message: 'No valid fields to update' } },
                { status: 400 }
            );
        }

        const { data: sequence, error } = await supabase
            .from('content_sequences')
            .update(filteredUpdates)
            .eq('id', (await params).id)
            .select()
            .single();

        if (error) {
            console.error('Error updating content sequence:', error);
            return NextResponse.json(
                { success: false, error: { message: 'Failed to update content sequence' } },
                { status: 500 }
            );
        }

        return NextResponse.json({
            success: true,
            data: { sequence },
        });
    } catch (error) {
        console.error('Error in content sequence update:', error);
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
