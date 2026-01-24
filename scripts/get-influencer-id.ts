import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function getInfluencer() {
    const { data, error } = await supabase
        .from('influencers')
        .select('id, username, platform, followers, niches')
        .limit(1)
        .single();

    if (error) {
        console.error('Error:', error);
        return;
    }

    console.log('Found influencer:');
    console.log(JSON.stringify(data, null, 2));
    console.log('\nTest with:');
    console.log(`curl -X POST http://localhost:3000/api/marketing-engine/products/generate \\`);
    console.log(`  -H "Content-Type: application/json" \\`);
    console.log(`  -d '{"influencerId": "${data.id}", "numberOfIdeas": 1}'`);
}

getInfluencer();
