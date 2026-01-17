#!/usr/bin/env tsx

/**
 * Quick diagnostic script to check database state
 */

import { createClient } from "@supabase/supabase-js";

async function main() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
        console.error("❌ Missing Supabase credentials");
        process.exit(1);
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    console.log("🔍 Checking database state...\n");

    // Count seed data
    const { count: seedCount } = await supabase
        .from("influencers")
        .select("*", { count: "exact", head: true })
        .eq("data_source", "seed");

    // Count real Instagram data
    const { count: realCount } = await supabase
        .from("influencers")
        .select("*", { count: "exact", head: true })
        .eq("data_source", "instagram_graph");

    // Count other data sources
    const { count: otherCount } = await supabase
        .from("influencers")
        .select("*", { count: "exact", head: true })
        .neq("data_source", "seed")
        .neq("data_source", "instagram_graph");

    // Get sample of real data
    const { data: realSamples } = await supabase
        .from("influencers")
        .select("username, full_name, niches, data_source")
        .eq("data_source", "instagram_graph")
        .limit(5);

    console.log("📊 Database Summary:");
    console.log("─".repeat(50));
    console.log(`Seed/Mock profiles:        ${(seedCount || 0).toLocaleString()}`);
    console.log(`Real Instagram profiles:   ${(realCount || 0).toLocaleString()}`);
    console.log(`Other data sources:        ${(otherCount || 0).toLocaleString()}`);
    console.log(`Total profiles:            ${((seedCount || 0) + (realCount || 0) + (otherCount || 0)).toLocaleString()}`);
    console.log("─".repeat(50));

    if (realCount && realCount > 0) {
        console.log("\n✅ Real Instagram profiles found:");
        console.log("─".repeat(50));
        realSamples?.forEach((profile, i) => {
            console.log(`${i + 1}. @${profile.username} - ${profile.full_name || "N/A"}`);
            console.log(`   Niches: ${profile.niches?.length ? profile.niches.join(", ") : "None"}`);
        });
    } else {
        console.log("\n❌ NO real Instagram profiles in database!");
        console.log("\n💡 To fix this:");
        console.log("   1. Go to http://localhost:3000/app/search");
        console.log("   2. Search for a real Instagram username like: @mkbhd");
        console.log("   3. The system will fetch and save the profile");
        console.log("   4. Then niche search will work!");
    }

    // Check what's visible in searches (excluding seed)
    const { count: visibleCount } = await supabase
        .from("influencers")
        .select("*", { count: "exact", head: true })
        .neq("data_source", "seed");

    console.log("\n🔎 Search Results (what users see):");
    console.log("─".repeat(50));
    console.log(`Visible profiles: ${(visibleCount || 0).toLocaleString()}`);
    console.log(`Hidden (seed):    ${(seedCount || 0).toLocaleString()}`);

    if (visibleCount === 0) {
        console.log("\n⚠️  This is why niche search shows NO RESULTS!");
        console.log("   → Seed data is filtered out");
        console.log("   → No real profiles fetched yet");
    }
}

main().catch(console.error);
