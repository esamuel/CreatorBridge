#!/usr/bin/env tsx

import { createClient } from "@supabase/supabase-js";

async function main() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
        console.error("❌ Missing Supabase credentials");
        process.exit(1);
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    console.log("🔍 Checking seed data...\n");

    const { data, count } = await supabase
        .from("influencers")
        .select("username, niches, followers", { count: "exact" })
        .eq("data_source", "seed")
        .limit(10);

    console.log(`Total seed profiles: ${count?.toLocaleString() || 0}\n`);
    console.log("Sample profiles:");
    console.log("─".repeat(60));

    data?.forEach(p => {
        console.log(`@${p.username.padEnd(20)} ${(p.followers || 0).toLocaleString().padStart(10)} followers`);
        console.log(`  Niches: ${p.niches?.join(", ") || "None"}`);
        console.log("");
    });
}

main().catch(console.error);
