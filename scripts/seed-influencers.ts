/**
 * Seed script to generate 300K mock Instagram influencer profiles.
 * 
 * Usage:
 *   1. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local
 *   2. Run: npx tsx scripts/seed-influencers.ts
 * 
 * This uses the service role key to bypass RLS and insert directly.
 */

import { createClient } from "@supabase/supabase-js";

// Config
const BATCH_SIZE = 1000; // Insert 1000 at a time
const TOTAL_INFLUENCERS = 300_000;

// Mock data pools
const FIRST_NAMES = [
  "Emma", "Olivia", "Ava", "Sophia", "Isabella", "Mia", "Charlotte", "Amelia",
  "Harper", "Evelyn", "Liam", "Noah", "Oliver", "Elijah", "James", "William",
  "Benjamin", "Lucas", "Henry", "Alexander", "Sofia", "Luna", "Aria", "Ella",
  "Camila", "Gianna", "Penelope", "Riley", "Layla", "Zoey", "Michael", "Daniel",
  "Matthew", "David", "Joseph", "Samuel", "John", "Ryan", "Tyler", "Brandon",
  "Jake", "Max", "Alex", "Chris", "Jordan", "Taylor", "Casey", "Morgan", "Sam"
];

const LAST_NAMES = [
  "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis",
  "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson",
  "Thomas", "Taylor", "Moore", "Jackson", "Martin", "Lee", "Perez", "Thompson",
  "White", "Harris", "Sanchez", "Clark", "Ramirez", "Lewis", "Robinson", "Walker",
  "Young", "Allen", "King", "Wright", "Scott", "Torres", "Hill", "Flores", "Green"
];

const COUNTRIES = [
  { code: "US", name: "United States", weight: 35 },
  { code: "GB", name: "United Kingdom", weight: 10 },
  { code: "CA", name: "Canada", weight: 5 },
  { code: "AU", name: "Australia", weight: 5 },
  { code: "DE", name: "Germany", weight: 4 },
  { code: "FR", name: "France", weight: 4 },
  { code: "IT", name: "Italy", weight: 3 },
  { code: "ES", name: "Spain", weight: 3 },
  { code: "BR", name: "Brazil", weight: 6 },
  { code: "MX", name: "Mexico", weight: 4 },
  { code: "IN", name: "India", weight: 8 },
  { code: "JP", name: "Japan", weight: 3 },
  { code: "KR", name: "South Korea", weight: 2 },
  { code: "IL", name: "Israel", weight: 2 },
  { code: "AE", name: "UAE", weight: 2 },
  { code: "NL", name: "Netherlands", weight: 2 },
  { code: "SE", name: "Sweden", weight: 1 },
  { code: "PL", name: "Poland", weight: 1 },
];

const CITIES_BY_COUNTRY: Record<string, string[]> = {
  US: ["New York", "Los Angeles", "Chicago", "Miami", "San Francisco", "Austin", "Seattle", "Denver", "Atlanta", "Boston"],
  GB: ["London", "Manchester", "Birmingham", "Liverpool", "Edinburgh", "Bristol"],
  CA: ["Toronto", "Vancouver", "Montreal", "Calgary"],
  AU: ["Sydney", "Melbourne", "Brisbane", "Perth"],
  DE: ["Berlin", "Munich", "Hamburg", "Frankfurt"],
  FR: ["Paris", "Lyon", "Marseille", "Nice"],
  IT: ["Milan", "Rome", "Florence", "Venice"],
  ES: ["Madrid", "Barcelona", "Valencia", "Seville"],
  BR: ["São Paulo", "Rio de Janeiro", "Brasília"],
  MX: ["Mexico City", "Guadalajara", "Monterrey"],
  IN: ["Mumbai", "Delhi", "Bangalore", "Chennai"],
  JP: ["Tokyo", "Osaka", "Kyoto"],
  KR: ["Seoul", "Busan"],
  IL: ["Tel Aviv", "Jerusalem", "Haifa"],
  AE: ["Dubai", "Abu Dhabi"],
  NL: ["Amsterdam", "Rotterdam"],
  SE: ["Stockholm", "Gothenburg"],
  PL: ["Warsaw", "Krakow"],
};

const NICHES = [
  "fashion", "beauty", "fitness", "travel", "food", "lifestyle", "tech", "gaming",
  "music", "art", "photography", "business", "finance", "education", "health",
  "parenting", "pets", "sports", "entertainment", "comedy", "diy", "home",
  "automotive", "crypto", "nft"
];

const HASHTAGS = [
  "fashion", "style", "ootd", "beauty", "makeup", "skincare", "fitness", "gym",
  "workout", "travel", "wanderlust", "food", "foodie", "recipe", "lifestyle",
  "tech", "gaming", "music", "art", "photography", "business", "motivation",
  "health", "wellness", "parenting", "mom", "pets", "dog", "cat", "sports",
  "comedy", "funny", "diy", "home", "decor", "crypto", "nft", "entrepreneur"
];

const BIO_TEMPLATES = [
  "{niche} enthusiast | {city} 📍",
  "Living my best life ✨ | {niche} creator",
  "{niche} | DM for collabs 📩",
  "🌟 {niche} content | Based in {city}",
  "{niche} blogger | Brand partnerships: email below",
  "Creating {niche} content daily | {city}",
  "Your go-to for {niche} inspo 💫",
  "{niche} | Lifestyle | {city} based",
  "Sharing my {niche} journey | Link in bio ⬇️",
  "🎯 {niche} tips & tricks | Collab? DM me",
];

// Helpers
function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickMultiple<T>(arr: T[], min: number, max: number): T[] {
  const count = min + Math.floor(Math.random() * (max - min + 1));
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

function weightedPick<T extends { weight: number }>(arr: T[]): T {
  const totalWeight = arr.reduce((sum, item) => sum + item.weight, 0);
  let random = Math.random() * totalWeight;
  for (const item of arr) {
    random -= item.weight;
    if (random <= 0) return item;
  }
  return arr[arr.length - 1];
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min: number, max: number, decimals = 2): number {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
}

function generateUsername(firstName: string, lastName: string): string {
  const styles = [
    () => `${firstName.toLowerCase()}${lastName.toLowerCase()}`,
    () => `${firstName.toLowerCase()}_${lastName.toLowerCase()}`,
    () => `${firstName.toLowerCase()}${randomInt(10, 99)}`,
    () => `${firstName.toLowerCase()}.${lastName.toLowerCase()}`,
    () => `the${firstName.toLowerCase()}`,
    () => `${firstName.toLowerCase()}official`,
    () => `${firstName.toLowerCase()}_${randomInt(1, 999)}`,
    () => `real${firstName.toLowerCase()}`,
  ];
  return pick(styles)();
}

function generateInfluencer(index: number) {
  const firstName = pick(FIRST_NAMES);
  const lastName = pick(LAST_NAMES);
  const username = generateUsername(firstName, lastName) + (index > 50000 ? index : "");
  const fullName = `${firstName} ${lastName}`;
  
  const country = weightedPick(COUNTRIES);
  const cities = CITIES_BY_COUNTRY[country.code] || ["Unknown"];
  const city = pick(cities);
  
  const niches = pickMultiple(NICHES, 1, 3);
  const hashtags = pickMultiple(HASHTAGS, 3, 8);
  
  // Generate realistic follower distribution (mostly nano/micro, few mega)
  let followers: number;
  const followerRoll = Math.random();
  if (followerRoll < 0.50) {
    followers = randomInt(1_000, 10_000); // 50% nano
  } else if (followerRoll < 0.80) {
    followers = randomInt(10_000, 50_000); // 30% micro
  } else if (followerRoll < 0.95) {
    followers = randomInt(50_000, 500_000); // 15% mid
  } else if (followerRoll < 0.99) {
    followers = randomInt(500_000, 1_000_000); // 4% macro
  } else {
    followers = randomInt(1_000_000, 10_000_000); // 1% mega
  }
  
  const following = randomInt(100, Math.min(followers, 7500));
  const postsCount = randomInt(50, 2000);
  const engagementRate = randomFloat(0.5, 15, 2);
  const avgLikes = Math.floor(followers * (engagementRate / 100) * randomFloat(0.6, 1.4));
  const avgComments = Math.floor(avgLikes * randomFloat(0.02, 0.1));
  const avgReelViews = Math.floor(followers * randomFloat(0.1, 0.5));
  
  const hasEmail = Math.random() < 0.4; // 40% have email
  const isBusiness = Math.random() < 0.6; // 60% business accounts
  const isVerified = followers > 100_000 && Math.random() < 0.3;
  const hasBrandCollabs = Math.random() < 0.35;
  
  const genders: ("male" | "female" | "other" | "unknown")[] = ["male", "female", "other", "unknown"];
  const gender = pick(genders.slice(0, 2)); // mostly male/female
  
  const ageRanges = ["18-24", "25-34", "35-44", "45-54"];
  const ageRange = pick(ageRanges);
  
  const languages = ["en", "es", "pt", "de", "fr", "it", "ja", "ko", "ar", "he"];
  const language = country.code === "US" || country.code === "GB" || country.code === "CA" || country.code === "AU"
    ? "en"
    : Math.random() < 0.7 ? "en" : pick(languages);
  
  const bio = pick(BIO_TEMPLATES)
    .replace("{niche}", pick(niches))
    .replace("{city}", city);
  
  const lastPostedDaysAgo = randomInt(0, 90);
  const lastPostedAt = new Date();
  lastPostedAt.setDate(lastPostedAt.getDate() - lastPostedDaysAgo);
  
  return {
    platform: "instagram" as const,
    username,
    full_name: fullName,
    avatar_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
    bio,
    followers,
    following,
    posts_count: postsCount,
    engagement_rate: engagementRate,
    avg_likes: avgLikes,
    avg_comments: avgComments,
    avg_reel_views: avgReelViews,
    avg_story_views: Math.floor(avgReelViews * 0.3),
    contact_email: hasEmail ? `${username}@gmail.com` : null,
    contact_phone: null,
    website_url: Math.random() < 0.3 ? `https://linktr.ee/${username}` : null,
    is_business_account: isBusiness,
    is_verified: isVerified,
    gender,
    age_range: ageRange,
    language,
    country: country.name,
    country_code: country.code,
    city,
    niches,
    hashtags,
    audience_gender: { male: randomInt(30, 50), female: randomInt(45, 65), other: randomInt(1, 5) },
    audience_age: { "18-24": randomInt(20, 40), "25-34": randomInt(25, 45), "35-44": randomInt(10, 25), "45+": randomInt(5, 15) },
    audience_top_countries: [
      { country: country.code, pct: randomInt(40, 70) },
      { country: "US", pct: randomInt(10, 30) },
    ],
    audience_interests: pickMultiple(NICHES, 2, 5),
    audience_credibility: randomInt(60, 98),
    has_brand_collabs: hasBrandCollabs,
    brand_mentions: hasBrandCollabs ? pickMultiple(["Nike", "Adidas", "Zara", "H&M", "Sephora", "Glossier", "Apple", "Samsung"], 0, 3) : [],
    last_posted_at: lastPostedAt.toISOString(),
    data_source: "seed",
  };
}

async function main() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  
  if (!supabaseUrl || !supabaseKey) {
    console.error("❌ Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
    console.log("Set these in .env.local or as environment variables.");
    process.exit(1);
  }
  
  const supabase = createClient(supabaseUrl, supabaseKey);
  
  console.log(`🚀 Seeding ${TOTAL_INFLUENCERS.toLocaleString()} influencers...`);
  console.log(`   Batch size: ${BATCH_SIZE}`);
  console.log(`   Total batches: ${Math.ceil(TOTAL_INFLUENCERS / BATCH_SIZE)}`);
  console.log("");
  
  let inserted = 0;
  let errors = 0;
  const startTime = Date.now();
  
  for (let i = 0; i < TOTAL_INFLUENCERS; i += BATCH_SIZE) {
    const batch = [];
    for (let j = 0; j < BATCH_SIZE && i + j < TOTAL_INFLUENCERS; j++) {
      batch.push(generateInfluencer(i + j));
    }
    
    const { error } = await supabase.from("influencers").insert(batch);
    
    if (error) {
      console.error(`❌ Batch ${Math.floor(i / BATCH_SIZE) + 1} failed:`, error.message);
      errors++;
      // Continue with next batch
    } else {
      inserted += batch.length;
    }
    
    // Progress update every 10 batches
    if ((i / BATCH_SIZE) % 10 === 0) {
      const elapsed = (Date.now() - startTime) / 1000;
      const rate = inserted / elapsed;
      const remaining = (TOTAL_INFLUENCERS - inserted) / rate;
      console.log(
        `📊 Progress: ${inserted.toLocaleString()} / ${TOTAL_INFLUENCERS.toLocaleString()} ` +
        `(${((inserted / TOTAL_INFLUENCERS) * 100).toFixed(1)}%) | ` +
        `${rate.toFixed(0)}/sec | ETA: ${(remaining / 60).toFixed(1)} min`
      );
    }
  }
  
  const totalTime = (Date.now() - startTime) / 1000;
  console.log("");
  console.log(`✅ Done! Inserted ${inserted.toLocaleString()} influencers in ${totalTime.toFixed(1)}s`);
  if (errors > 0) {
    console.log(`⚠️  ${errors} batches had errors (some duplicates expected)`);
  }
}

main().catch(console.error);
