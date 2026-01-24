import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { aiContentGenerator } from '../src/lib/marketing-engine/services/content-generator';

dotenv.config({ path: '.env.local' });

async function run() {
    console.log('Starting content generation test...');

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

    if (!supabaseUrl || !serviceKey) {
        console.error('❌ Missing environment variables (SUPABASE_URL or SERVICE_ROLE_KEY)');
        return;
    }

    const supabase = createClient(supabaseUrl, serviceKey);

    // 1. Get a product
    console.log('Fetching product...');
    const { data: products, error: productError } = await supabase
        .from('creator_products')
        .select('*, influencers(*)')
        .limit(1);

    if (productError) {
        console.error('❌ Error fetching products:', productError);
        return;
    }

    if (!products || products.length === 0) {
        console.error('❌ No products found in database');
        return;
    }

    const product = products[0];
    console.log(`✅ Found product: "${product.product_name}" (ID: ${product.id})`);

    // 2. Generate content
    console.log('🤖 Generating content sequence with Gemini...');
    try {
        const startTime = Date.now();
        const sequence = await aiContentGenerator.generateContentSequence({
            product: product,
            influencerData: product.influencers,
            sequenceType: 'launch',
            durationDays: 14
        });
        const duration = (Date.now() - startTime) / 1000;

        console.log(`✅ Generation successful in ${duration.toFixed(1)}s`);
        console.log(`   Items generated: ${sequence.content_items?.length}`);

        // 3. Insert into DB
        console.log('💾 Saving to database...');
        const { data, error } = await supabase.from('content_sequences').insert({
            product_id: product.id,
            influencer_id: product.influencer_id,
            sequence_type: 'launch',
            duration_days: 14,
            content_items: sequence.content_items,
            strategy_overview: sequence.strategy_overview,
            predicted_reach_min: sequence.predicted_reach_min,
            predicted_reach_max: sequence.predicted_reach_max,
            predicted_engagement_rate: sequence.predicted_engagement_rate,
            predicted_conversion_rate: sequence.predicted_conversion_rate,
            status: 'draft'
        }).select().single();

        if (error) {
            console.error('❌ DB Insert Error:', error);
        } else {
            console.log(`✅ TEST PASSED. Saved sequence ID: ${data.id}`);
        }

    } catch (err) {
        console.error('❌ Generation Failed:', err);
    }
}

run();
