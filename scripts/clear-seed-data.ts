/**
 * Clear all seed/mock data from the database
 * 
 * This will delete all influencers with data_source = 'seed'
 * Real Instagram data (data_source = 'instagram_graph') will be preserved
 * 
 * Usage:
 *   npx tsx scripts/clear-seed-data.ts
 */

import { createClient } from "@supabase/supabase-js";

async function main() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
        console.error("❌ Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
        console.log("Set these in .env.local or as environment variables.");
        process.exit(1);
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    console.log("🔍 Checking for seed data...");

    // Count seed data
    const { count: seedCount, error: countError } = await supabase
        .from("influencers")
        .select("*", { count: "exact", head: true })
        .eq("data_source", "seed");

    if (countError) {
        console.error("❌ Error counting seed data:", countError.message);
        process.exit(1);
    }

    // Count real data
    const { count: realCount, error: realCountError } = await supabase
        .from("influencers")
        .select("*", { count: "exact", head: true })
        .neq("data_source", "seed");

    if (realCountError) {
        console.error("❌ Error counting real data:", realCountError.message);
        process.exit(1);
    }

    console.log(`\n📊 Current Database Stats:`);
    console.log(`   Seed/Mock profiles: ${(seedCount || 0).toLocaleString()}`);
    console.log(`   Real API profiles: ${(realCount || 0).toLocaleString()}`);
    console.log(`   Total profiles: ${((seedCount || 0) + (realCount || 0)).toLocaleString()}`);

    if (!seedCount || seedCount === 0) {
        console.log("\n✅ No seed data found. Database is clean!");
        process.exit(0);
    }

    console.log(`\n⚠️  This will DELETE ${seedCount.toLocaleString()} seed profiles!`);
    console.log(`   Real API profiles (${(realCount || 0).toLocaleString()}) will be preserved.`);
    console.log("\n⏳ Deleting in 3 seconds... (Press Ctrl+C to cancel)");

    await new Promise((resolve) => setTimeout(resolve, 3000));

    console.log("\n🗑️  Deleting seed data...");

    const { error: deleteError } = await supabase
        .from("influencers")
        .delete()
        .eq("data_source", "seed");

    if (deleteError) {
        console.error("❌ Error deleting seed data:", deleteError.message);
        process.exit(1);
    }

    // Verify deletion
    const { count: remainingSeed } = await supabase
        .from("influencers")
        .select("*", { count: "exact", head: true })
        .eq("data_source", "seed");

    const { count: finalRealCount } = await supabase
        .from("influencers")
        .select("*", { count: "exact", head: true })
        .neq("data_source", "seed");

    console.log("\n✅ Cleanup Complete!");
    console.log(`   Seed profiles deleted: ${(seedCount || 0).toLocaleString()}`);
    console.log(`   Seed profiles remaining: ${remainingSeed || 0}`);
    console.log(`   Real API profiles: ${(finalRealCount || 0).toLocaleString()}`);
    console.log("\nYour database now contains only real Instagram data! 🎉");
}

main().catch((err) => {
    console.error("❌ Unexpected error:", err);
    process.exit(1);
});
