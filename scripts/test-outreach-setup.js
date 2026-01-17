#!/usr/bin/env node

/**
 * Test script to check if outreach tables exist
 * Run with: node scripts/test-outreach-setup.js
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Missing Supabase credentials in .env.local');
    console.error('   Need: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testOutreachSetup() {
    console.log('🔍 Checking Outreach & Relationship Management Setup...\n');

    const tablesToCheck = [
        'workspaces',
        'email_templates',
        'outreach_campaigns',
        'outreach_emails',
        'follow_up_rules',
        'influencer_relationships',
        'influencer_activities',
        'custom_field_categories',
        'calendar_events',
        'content_briefs',
    ];

    let allTablesExist = true;
    let workspaceExists = false;

    for (const table of tablesToCheck) {
        try {
            const { data, error } = await supabase
                .from(table)
                .select('id')
                .limit(1);

            if (error) {
                if (error.code === '42P01') {
                    console.log(`❌ Table "${table}" does NOT exist`);
                    allTablesExist = false;
                } else {
                    console.log(`⚠️  Table "${table}" exists but got error: ${error.message}`);
                }
            } else {
                console.log(`✅ Table "${table}" exists`);
                if (table === 'workspaces' && data && data.length > 0) {
                    workspaceExists = true;
                }
            }
        } catch (err) {
            console.log(`❌ Error checking table "${table}": ${err.message}`);
            allTablesExist = false;
        }
    }

    console.log('\n📊 Summary:');

    if (!allTablesExist) {
        console.log('\n❌ MISSING TABLES DETECTED!');
        console.log('\n📝 To fix this:');
        console.log('   1. Open your Supabase Dashboard');
        console.log('   2. Go to SQL Editor');
        console.log('   3. Run the contents of: supabase/outreach-schema.sql');
        console.log('\n   See docs/OUTREACH_SETUP.md for detailed instructions');
    } else {
        console.log('\n✅ All tables exist!');
    }

    if (!workspaceExists) {
        console.log('\n⚠️  No workspace found in database');
        console.log('\n📝 To fix this:');
        console.log('   1. Run: npm run setup:workspace');
        console.log('   2. Or create a workspace manually in Supabase');
    } else {
        console.log('✅ Workspace exists');
    }

    console.log('\n🎯 Next Steps:');
    if (!allTablesExist) {
        console.log('   → Apply database schema first (see above)');
    } else if (!workspaceExists) {
        console.log('   → Create a workspace (see above)');
    } else {
        console.log('   → You\'re all set! Try creating a campaign at /app/outreach');
    }

    console.log('\n📚 Documentation:');
    console.log('   • Quick Setup: docs/OUTREACH_SETUP.md');
    console.log('   • Full Docs: docs/OUTREACH_IMPLEMENTATION.md');
    console.log('   • What\'s New: docs/WHATS_NEW.md\n');
}

testOutreachSetup().catch(console.error);
