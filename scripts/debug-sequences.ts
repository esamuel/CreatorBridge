
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

// Load env vars
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase URL or Key');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function main() {
    console.log('Testing content_sequences query...');

    const { data, error } = await supabase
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
        .limit(5);

    if (error) {
        console.error('Error fetching sequences:', error);
    } else {
        console.log('Successfully fetched sequences:', data?.length);
        if (data && data.length > 0) {
            console.log('Sample sequence:', JSON.stringify(data[0], null, 2));
        }
    }
}

main();
