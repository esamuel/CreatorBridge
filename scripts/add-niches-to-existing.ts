#!/usr/bin/env tsx

/**
 * Add niches to existing Instagram profiles that don't have them
 * This analyzes bio and recent posts to detect niches
 */

import { createClient } from "@supabase/supabase-js";

// Same niche detection logic from instagram.ts
function detectNiches(bio: string | null | undefined, captions: string[]): string[] {
    const detectedNiches = new Set<string>();

    const nicheKeywords: Record<string, string[]> = {
        fashion: ["fashion", "style", "ootd", "outfit", "clothing", "apparel", "designer", "runway", "couture"],
        beauty: ["beauty", "makeup", "cosmetics", "skincare", "glow", "foundation", "lipstick", "eyeshadow"],
        fitness: ["fitness", "workout", "gym", "training", "exercise", "bodybuilding", "crossfit", "athlete"],
        wellness: ["wellness", "health", "mindfulness", "meditation", "selfcare", "healing", "holistic"],
        lifestyle: ["lifestyle", "living", "daily", "vlog", "blogger"],
        nutrition: ["nutrition", "diet", "healthy eating", "meal prep", "calories", "protein", "vitamins"],
        makeup: ["makeup", "mua", "beauty guru", "tutorial", "contour", "highlight"],
        skincare: ["skincare", "skin care", "serum", "moisturizer", "cleanser", "routine", "glow"],
        haircare: ["hair", "haircare", "hairstyle", "salon", "curls", "braids"],
        cooking: ["cooking", "chef", "recipe", "culinary", "baking", "kitchen"],
        travel: ["travel", "wanderlust", "explore", "adventure", "destination", "vacation", "trip"],
        dance: ["dance", "dancer", "choreography", "ballet", "hiphop"],
        food: ["food", "foodie", "restaurant", "cuisine", "tasty", "delicious", "yummy"],
        gym: ["gym", "gains", "muscle", "weights", "lifting", "strength"],
        yoga: ["yoga", "yogi", "namaste", "asana", "flow", "zen"],
        parenting: ["mom", "dad", "parent", "baby", "kids", "family", "motherhood", "fatherhood"],
        home: ["home", "decor", "interior", "design", "furniture", "renovation"],
        career: ["career", "professional", "business", "entrepreneur", "corporate"],
        productivity: ["productivity", "organization", "planner", "goals", "hustle"],
        tech: ["tech", "technology", "gadget", "software", "coding", "developer", "programming"],
        gadgets: ["gadget", "electronics", "device", "smartphone", "tablet"],
        finance: ["finance", "money", "investing", "stocks", "trading", "wealth"],
        gaming: ["gaming", "gamer", "esports", "streamer", "playstation", "xbox", "pc gaming"],
        comedy: ["comedy", "comedian", "funny", "humor", "jokes", "laugh"],
        entertainment: ["entertainment", "celebrity", "show", "movie", "tv", "actor", "actress"],
        music: ["music", "musician", "singer", "artist", "producer", "dj", "song"],
        art: ["art", "artist", "painting", "drawing", "creative", "gallery"],
        photography: ["photography", "photographer", "photo", "camera", "portrait", "landscape"],
        pets: ["pet", "dog", "cat", "puppy", "kitten", "animal lover"],
        crypto: ["crypto", "cryptocurrency", "bitcoin", "blockchain", "nft", "web3"],
        sports: ["sports", "athlete", "football", "basketball", "soccer", "tennis", "wrestling"],
    };

    const textToAnalyze = [bio || "", ...captions].join(" ").toLowerCase();

    for (const [niche, keywords] of Object.entries(nicheKeywords)) {
        for (const keyword of keywords) {
            if (textToAnalyze.includes(keyword.toLowerCase())) {
                detectedNiches.add(niche);
                break;
            }
        }
    }

    if (detectedNiches.size === 0 && bio) {
        detectedNiches.add("lifestyle");
    }

    return Array.from(detectedNiches);
}

async function main() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
        console.error("❌ Missing Supabase credentials");
        process.exit(1);
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    console.log("🔍 Finding Instagram profiles without niches...\n");

    // Get all real Instagram profiles
    const { data: profiles, error } = await supabase
        .from("influencers")
        .select("id, username, full_name, bio")
        .eq("data_source", "instagram_graph")
        .or("niches.is.null,niches.eq.{}");

    if (error) {
        console.error("❌ Error fetching profiles:", error.message);
        process.exit(1);
    }

    if (!profiles || profiles.length === 0) {
        console.log("✅ All profiles already have niches!");
        process.exit(0);
    }

    console.log(`Found ${profiles.length} profiles to update:\n`);

    let updated = 0;
    for (const profile of profiles) {
        // Get external profile data for this influencer
        const { data: externalProfile } = await supabase
            .from("influencer_external_profiles")
            .select("raw_profile")
            .eq("influencer_id", profile.id)
            .eq("platform", "instagram")
            .single();

        // Extract captions from raw profile if available
        const captions: string[] = [];
        if (externalProfile?.raw_profile?.recent_posts) {
            for (const post of externalProfile.raw_profile.recent_posts) {
                if (post.caption) {
                    captions.push(post.caption);
                }
            }
        }

        // Detect niches
        const niches = detectNiches(profile.bio, captions);

        if (niches.length > 0) {
            // Update profile with detected niches
            const { error: updateError } = await supabase
                .from("influencers")
                .update({ niches })
                .eq("id", profile.id);

            if (updateError) {
                console.error(`❌ Error updating @${profile.username}:`, updateError.message);
            } else {
                console.log(`✅ @${profile.username} (${profile.full_name || "N/A"})`);
                console.log(`   Detected niches: ${niches.join(", ")}\n`);
                updated++;
            }
        } else {
            console.log(`⚠️  @${profile.username} - No niches detected\n`);
        }
    }

    console.log("─".repeat(50));
    console.log(`✅ Updated ${updated} out of ${profiles.length} profiles`);
    console.log("\n🎉 Niche search should now work!");
    console.log("   Try clicking a niche button in the search page.");
}

main().catch(console.error);
