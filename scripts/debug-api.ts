
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load .env.local manually since we aren't in Next.js context
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

async function checkInfluencerAPI(id: string) {
    console.log('\n🔍 Debugging Influencer API Logic...\n');

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    console.log('1. Environment Variables:');
    console.log(`   - NEXT_PUBLIC_SUPABASE_URL: ${url ? '✅ Found' : '❌ Missing'}`);
    console.log(`   - SUPABASE_SERVICE_ROLE_KEY: ${serviceKey ? '✅ Found' : '❌ Missing'}`);

    if (!url || !serviceKey) {
        console.error('\n❌ CRITICAL: Missing Environment Variables');
        return;
    }

    console.log('\n2. Testing Supabase Admin Client Connection...');
    try {
        const supabase = createClient(url, serviceKey);

        console.log(`\n3. Querying Influencer ID: ${id}`);
        const { data, error } = await supabase
            .from('influencers')
            .select('*')
            .eq('id', id)
            .single();

        if (error) {
            console.log('\n❌ Database Query Failed:');
            console.error(JSON.stringify(error, null, 2));
        } else if (!data) {
            console.log('\n❌ Query Successful but No Data Returned (404)');
        } else {
            console.log('\n✅ Success! Data found:');
            console.log(`   - Name: ${data.full_name || data.username}`);
            console.log(`   - ID: ${data.id}`);
        }

    } catch (err) {
        console.log('\n❌ Client Creation/Execution Error:');
        console.error(err);
    }
}

// ID taken from your error logs
const TARGET_ID = 'acb801dd-628e-4ce4-b8f1-d1c93a7b8336';

checkInfluencerAPI(TARGET_ID);
