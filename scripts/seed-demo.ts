/**
 * Quick seed script for demo/testing - generates 1,000 influencers.
 * 
 * Usage:
 *   1. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local
 *   2. Run: npx tsx scripts/seed-demo.ts
 */

import { createClient } from "@supabase/supabase-js";

const BATCH_SIZE = 100;
const TOTAL = 1000; // Small batch for quick testing

// Simplified data pools
const NAMES = ["Emma", "Olivia", "Sophia", "Liam", "Noah", "Oliver", "James", "Lucas", "Mia", "Ava", "Luna", "Aria", "Max", "Alex", "Jordan", "Taylor"];
const LASTS = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Davis", "Miller", "Wilson", "Moore", "Taylor"];
const COUNTRIES = [
  { code: "US", name: "United States", cities: ["New York", "Los Angeles", "Miami", "Chicago"] },
  { code: "GB", name: "United Kingdom", cities: ["London", "Manchester"] },
  { code: "IL", name: "Israel", cities: ["Tel Aviv", "Jerusalem"] },
  { code: "DE", name: "Germany", cities: ["Berlin", "Munich"] },
  { code: "FR", name: "France", cities: ["Paris", "Lyon"] },
];
const NICHES = ["fashion", "beauty", "fitness", "travel", "food", "lifestyle", "tech", "gaming", "music", "photography"];

function pick<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)]; }
function pickN<T>(arr: T[], n: number): T[] { return [...arr].sort(() => Math.random() - 0.5).slice(0, n); }
function rand(min: number, max: number): number { return Math.floor(Math.random() * (max - min + 1)) + min; }

function generate(i: number) {
  const first = pick(NAMES);
  const last = pick(LASTS);
  const username = `${first.toLowerCase()}${last.toLowerCase()}${i}`;
  const country = pick(COUNTRIES);
  const city = pick(country.cities);
  const niches = pickN(NICHES, rand(1, 3));
  
  const followers = rand(1000, 500000);
  const engagement = parseFloat((Math.random() * 10 + 0.5).toFixed(2));
  const avgLikes = Math.floor(followers * (engagement / 100));
  
  return {
    platform: "instagram",
    username,
    full_name: `${first} ${last}`,
    avatar_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
    bio: `${pick(niches)} creator | ${city} 📍`,
    followers,
    following: rand(100, 2000),
    posts_count: rand(50, 500),
    engagement_rate: engagement,
    avg_likes: avgLikes,
    avg_comments: Math.floor(avgLikes * 0.05),
    avg_reel_views: Math.floor(followers * 0.2),
    avg_story_views: Math.floor(followers * 0.05),
    contact_email: Math.random() < 0.4 ? `${username}@gmail.com` : null,
    is_business_account: Math.random() < 0.6,
    is_verified: followers > 100000 && Math.random() < 0.3,
    gender: pick(["male", "female"]),
    age_range: pick(["18-24", "25-34", "35-44"]),
    language: "en",
    country: country.name,
    country_code: country.code,
    city,
    niches,
    hashtags: pickN(NICHES, rand(3, 6)),
    audience_credibility: rand(60, 95),
    has_brand_collabs: Math.random() < 0.3,
    last_posted_at: new Date(Date.now() - rand(0, 30) * 24 * 60 * 60 * 1000).toISOString(),
    data_source: "seed",
  };
}

async function main() {
  // Load .env.local if exists
  try {
    const dotenv = await import('dotenv');
    dotenv.config({ path: '.env.local' });
  } catch {
    // dotenv not installed, that's ok
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  
  if (!url || !key) {
    console.error("\n❌ Missing Supabase credentials!\n");
    console.error("Please create .env.local with:");
    console.error("  NEXT_PUBLIC_SUPABASE_URL=your_project_url");
    console.error("  SUPABASE_SERVICE_ROLE_KEY=your_service_role_key\n");
    console.error("Get these from: Supabase Dashboard → Settings → API\n");
    process.exit(1);
  }
  
  const supabase = createClient(url, key);
  
  // Check if table exists
  console.log("\n🔍 Checking database connection...");
  const { count, error: countError } = await supabase
    .from("influencers")
    .select("*", { count: "exact", head: true });
    
  if (countError) {
    console.error("\n❌ Database error:", countError.message);
    console.error("\nMake sure you ran the schema.sql in Supabase SQL Editor first!\n");
    process.exit(1);
  }
  
  console.log(`📊 Current influencers in database: ${count || 0}`);
  console.log(`🚀 Seeding ${TOTAL} demo influencers...\n`);
  
  let inserted = 0;
  for (let i = 0; i < TOTAL; i += BATCH_SIZE) {
    const batch = [];
    for (let j = 0; j < BATCH_SIZE && i + j < TOTAL; j++) {
      batch.push(generate(i + j));
    }
    const { error } = await supabase.from("influencers").insert(batch);
    if (error) {
      console.error(`❌ Batch error:`, error.message);
    } else {
      inserted += batch.length;
      const pct = Math.round((inserted / TOTAL) * 100);
      process.stdout.write(`\r✓ ${inserted} / ${TOTAL} (${pct}%)`);
    }
  }
  
  console.log(`\n\n✅ Done! Inserted ${inserted} influencers.`);
  console.log(`📊 Total in database: ${(count || 0) + inserted}`);
  console.log(`\n🎉 You can now test the search at: http://localhost:3000/app/search\n`);
}

main().catch(console.error);
