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

        const { data: products, error } = await supabase
            .from('creator_products')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            return NextResponse.json(
                { success: false, error: { message: error.message } },
                { status: 500 }
            );
        }

        return NextResponse.json({
            success: true,
            data: { products }
        });
    } catch (error) {
        return NextResponse.json(
            { success: false, error: { message: 'Internal server error' } },
            { status: 500 }
        );
    }
}
