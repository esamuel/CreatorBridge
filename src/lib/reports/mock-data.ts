import type { InfluencerReport, ReportPreview } from "@/lib/types/report";
import type { Influencer } from "@/lib/types/influencer";

// Generate deterministic random number from seed
function seededRandom(seed: string): () => number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash) + seed.charCodeAt(i);
    hash = hash & hash;
  }
  return () => {
    hash = (hash * 1103515245 + 12345) & 0x7fffffff;
    return hash / 0x7fffffff;
  };
}

// Sample hashtags by niche
const HASHTAG_POOLS: Record<string, string[]> = {
  fitness: ["#fitness", "#workout", "#gym", "#fitfam", "#bodybuilding", "#gains", "#fitlife", "#training", "#motivation", "#health"],
  fashion: ["#fashion", "#style", "#ootd", "#fashionista", "#streetstyle", "#designer", "#trendy", "#lookbook", "#fashionblogger", "#outfitoftheday"],
  travel: ["#travel", "#wanderlust", "#adventure", "#explore", "#travelgram", "#vacation", "#globetrotter", "#travelblogger", "#bucketlist", "#journey"],
  food: ["#foodie", "#foodporn", "#yummy", "#delicious", "#cooking", "#recipe", "#chef", "#homemade", "#instafood", "#foodblogger"],
  tech: ["#tech", "#technology", "#gadgets", "#innovation", "#digital", "#startup", "#coding", "#ai", "#software", "#developer"],
  default: ["#ad", "#sponsored", "#partner", "#collab", "#brandpartner", "#gifted", "#paidpartnership", "#ambassador", "#promo", "#affiliate"],
};

// Sample mentions
const MENTION_POOLS = [
  "@nike", "@adidas", "@gymshark", "@fashionnova", "@sephora", "@ulta", "@amazon", "@shopify",
  "@netflix", "@spotify", "@apple", "@samsung", "@google", "@microsoft", "@meta", "@tiktok",
  "@cocacola", "@redbull", "@mcdonalds", "@starbucks", "@louisvuitton", "@gucci", "@chanel",
];

// Countries with flags
const COUNTRIES = [
  { name: "United States", code: "US", flag: "🇺🇸" },
  { name: "United Kingdom", code: "GB", flag: "🇬🇧" },
  { name: "Canada", code: "CA", flag: "🇨🇦" },
  { name: "Australia", code: "AU", flag: "🇦🇺" },
  { name: "Germany", code: "DE", flag: "🇩🇪" },
  { name: "France", code: "FR", flag: "🇫🇷" },
  { name: "India", code: "IN", flag: "🇮🇳" },
  { name: "Brazil", code: "BR", flag: "🇧🇷" },
  { name: "Japan", code: "JP", flag: "🇯🇵" },
  { name: "Mexico", code: "MX", flag: "🇲🇽" },
  { name: "Spain", code: "ES", flag: "🇪🇸" },
  { name: "Italy", code: "IT", flag: "🇮🇹" },
  { name: "Netherlands", code: "NL", flag: "🇳🇱" },
  { name: "Sweden", code: "SE", flag: "🇸🇪" },
  { name: "Indonesia", code: "ID", flag: "🇮🇩" },
];

// Cities
const CITIES = [
  { name: "Los Angeles", flag: "🇺🇸" },
  { name: "New York City", flag: "🇺🇸" },
  { name: "London", flag: "🇬🇧" },
  { name: "Chicago", flag: "🇺🇸" },
  { name: "Singapore", flag: "🇸🇬" },
  { name: "Miami", flag: "🇺🇸" },
  { name: "Toronto", flag: "🇨🇦" },
  { name: "Sydney", flag: "🇦🇺" },
  { name: "Paris", flag: "🇫🇷" },
  { name: "Dubai", flag: "🇦🇪" },
];

// Languages
const LANGUAGES = [
  "English", "Spanish", "Portuguese", "German", "French", "Italian",
  "Dutch", "Swedish", "Arabic", "Hindi", "Japanese", "Korean",
  "Russian", "Polish", "Indonesian", "Danish", "Norwegian", "Finnish",
];

// Notable influencers
const NOTABLE_INFLUENCERS = [
  { username: "khaby00", followers: 81060000 },
  { username: "cristiano", followers: 620000000 },
  { username: "kyliejenner", followers: 399000000 },
  { username: "therock", followers: 395000000 },
  { username: "mrbeast", followers: 60530000 },
  { username: "charlidamelio", followers: 43920000 },
  { username: "pewdiepie", followers: 21000000 },
  { username: "shakira", followers: 92000000 },
  { username: "tombrady", followers: 15000000 },
  { username: "emmawatson", followers: 72000000 },
  { username: "zendaya", followers: 180000000 },
  { username: "leomessi", followers: 503000000 },
];

// Interests
const INTERESTS = [
  "Electronics & Computers", "Shopping & Retail", "Television & Film", "Sports",
  "Cars & Motorbikes", "Toys, Children & Baby", "Beauty & Cosmetics", "Fashion & Apparel",
  "Health & Fitness", "Food & Beverage", "Travel & Tourism", "Home & Garden",
  "Music & Entertainment", "Art & Design", "Gaming", "Finance & Investing",
];

export function generateMockReport(influencer: Influencer): InfluencerReport {
  const rand = seededRandom(influencer.id);

  // Determine primary niche for hashtag selection
  const primaryNiche = influencer.niches?.[0]?.toLowerCase() || "default";
  const nicheHashtags = HASHTAG_POOLS[primaryNiche] || HASHTAG_POOLS.default;

  // Generate follower types (should sum to ~100%)
  const realFollowers = 60 + rand() * 20; // 60-80%
  const massFollowers = 5 + rand() * 15;  // 5-20%
  const influencersPercent = 2 + rand() * 6; // 2-8%
  const suspicious = 100 - realFollowers - massFollowers - influencersPercent;

  // Generate follower history (last 7 months)
  const now = new Date();
  const baseFollowers = influencer.followers * 0.85;
  const followerHistory = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(now);
    date.setMonth(date.getMonth() - (6 - i));
    const growth = (i + 1) / 7;
    const variance = 0.95 + rand() * 0.1;
    return {
      date: date.toISOString().slice(0, 7) + "-01",
      followers: Math.round(baseFollowers + (influencer.followers - baseFollowers) * growth * variance),
    };
  });

  // Generate age/gender distribution
  const malePercent = 30 + rand() * 50; // 30-80%
  const femalePercent = 100 - malePercent - 8 - rand() * 5; // rest minus unlisted
  const ageGroups = [
    { range: "13-17", female: 1 + rand() * 3, male: 3 + rand() * 8 },
    { range: "18-24", female: 5 + rand() * 10, male: 20 + rand() * 25 },
    { range: "25-34", female: 5 + rand() * 12, male: 10 + rand() * 15 },
    { range: "35-44", female: 1 + rand() * 3, male: 2 + rand() * 5 },
    { range: "45-64", female: 0.5 + rand() * 2, male: 1 + rand() * 3 },
  ];

  // Generate countries
  const countryCount = 5 + Math.floor(rand() * 5);
  let remainingPct = 100;
  const countries = COUNTRIES.slice(0, countryCount).map((c, i) => {
    const pct = i === 0 ? 40 + rand() * 20 : Math.min(remainingPct * 0.5, 3 + rand() * 10);
    remainingPct -= pct;
    return { ...c, percentage: Math.round(pct * 100) / 100 };
  }).sort((a, b) => b.percentage - a.percentage);

  // Generate cities
  const cityCount = 5 + Math.floor(rand() * 3);
  const cities = CITIES.slice(0, cityCount).map((c, i) => ({
    name: c.name,
    country_flag: c.flag,
    percentage: Math.round((0.5 + rand() * 3) * 100) / 100,
  })).sort((a, b) => b.percentage - a.percentage);

  // Generate languages
  let langRemaining = 100;
  const langCount = 8 + Math.floor(rand() * 6);
  const languages = LANGUAGES.slice(0, langCount).map((name, i) => {
    const pct = i === 0 ? 70 + rand() * 20 : Math.min(langRemaining * 0.4, 0.5 + rand() * 3);
    langRemaining -= pct;
    return { name, percentage: Math.round(pct * 100) / 100 };
  }).sort((a, b) => b.percentage - a.percentage);

  // Generate ethnicities
  const ethnicities = [
    { name: "White / Caucasian", percentage: 50 + rand() * 20, color: "#4ade80" },
    { name: "African American", percentage: 10 + rand() * 15, color: "#fb923c" },
    { name: "Asian", percentage: 8 + rand() * 12, color: "#fbbf24" },
    { name: "Hispanic", percentage: 4 + rand() * 10, color: "#818cf8" },
  ];

  // Generate hashtags (mix of niche + general)
  const hashtagCount = 8 + Math.floor(rand() * 6);
  const hashtags = [...nicheHashtags, ...HASHTAG_POOLS.default]
    .sort(() => rand() - 0.5)
    .slice(0, hashtagCount);

  // Generate mentions
  const mentionCount = 10 + Math.floor(rand() * 15);
  const mentions = MENTION_POOLS
    .sort(() => rand() - 0.5)
    .slice(0, mentionCount)
    .map(username => ({ username, url: `https://instagram.com/${username.slice(1)}` }));

  // Generate interests
  const interestCount = 4 + Math.floor(rand() * 4);
  const interests = INTERESTS.sort(() => rand() - 0.5).slice(0, interestCount);

  // Generate notable followers
  const notableCount = 8 + Math.floor(rand() * 6);
  const notable = NOTABLE_INFLUENCERS
    .sort(() => rand() - 0.5)
    .slice(0, notableCount)
    .map(n => ({ ...n, avatar_url: null }));

  // Calculate growth variable so we can use it in risk analysis
  const followersGrowth = Math.round((-2 + rand() * 12) * 100) / 100;

  return {
    id: `report-${influencer.id}`,
    influencer_id: influencer.id,
    generated_at: new Date().toISOString(),

    profile: {
      username: influencer.username,
      full_name: influencer.full_name || influencer.username,
      avatar_url: influencer.avatar_url,
      platform: influencer.platform,
      verified: rand() > 0.3, // 70% chance verified
      bio: influencer.bio,
    },

    metrics: {
      followers: influencer.followers,
      followers_growth: followersGrowth, // -2% to +10%
      engagement_rate: influencer.engagement_rate,
      credibility_score: Math.round((70 + rand() * 20) * 100) / 100, // 70-90%
    },

    risk_analysis: {
      purchased_followers: suspicious > 25 || rand() < 0.1,
      bot_comments: rand() < 0.15,
      declining_followers: followersGrowth < 0,
    },

    highlights: {
      total_posts: 100 + Math.floor(rand() * 500),
      avg_likes: Math.round(influencer.avg_likes || influencer.followers * 0.05),
      avg_comments: Math.round((influencer.avg_likes || influencer.followers * 0.05) * 0.02),
      avg_reel_views: Math.round(influencer.followers * (0.5 + rand() * 1.5)),
      sponsored_performance: Math.round((0.8 + rand() * 1.5) * 100) / 100,
    },

    follower_types: {
      real_followers: Math.round(realFollowers * 10) / 10,
      mass_followers: Math.round(massFollowers * 10) / 10,
      influencers: Math.round(influencersPercent * 10) / 10,
      suspicious: Math.round(suspicious * 10) / 10,
    },

    hashtags,
    top_mentions: mentions,
    top_interests: interests,

    audience: {
      gender: {
        female: Math.round(femalePercent * 100) / 100,
        male: Math.round(malePercent * 100) / 100,
        unlisted: Math.round((100 - femalePercent - malePercent) * 100) / 100,
      },
      age_groups: ageGroups.map(g => ({
        range: g.range,
        female: Math.round(g.female * 100) / 100,
        male: Math.round(g.male * 100) / 100,
      })),
      ethnicities,
      countries,
      cities,
      languages,
    },

    follower_history: followerHistory,
    notable_followers: notable,
  };
}

export function generateReportPreview(influencer: Influencer): ReportPreview {
  const report = generateMockReport(influencer);
  return {
    influencer_id: influencer.id,
    profile: report.profile,
    metrics: report.metrics,
    follower_types: report.follower_types,
  };
}
