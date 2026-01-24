import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import type { InfluencerSearchParams, InfluencerSearchResult } from "@/lib/types/influencer";

export async function GET(request: NextRequest) {
  try {
    // Use admin client to bypass RLS for public search
    const supabase = createSupabaseAdminClient();
    const { searchParams } = new URL(request.url);

    // Parse params
    const params: InfluencerSearchParams = {
      query: searchParams.get("query") || undefined,
      platform: (searchParams.get("platform") as InfluencerSearchParams["platform"]) || undefined,
      followers_min: searchParams.get("followers_min") ? Number(searchParams.get("followers_min")) : undefined,
      followers_max: searchParams.get("followers_max") ? Number(searchParams.get("followers_max")) : undefined,
      engagement_min: searchParams.get("engagement_min") ? Number(searchParams.get("engagement_min")) : undefined,
      engagement_max: searchParams.get("engagement_max") ? Number(searchParams.get("engagement_max")) : undefined,
      country_code: searchParams.get("country_code") || undefined,
      city: searchParams.get("city") || undefined,
      has_email: searchParams.get("has_email") === "true" ? true : undefined,
      has_phone: searchParams.get("has_phone") === "true" ? true : undefined,
      is_business: searchParams.get("is_business") === "true" ? true : undefined,
      is_verified: searchParams.get("is_verified") === "true" ? true : undefined,
      niches: searchParams.get("niches")?.split(",").filter(Boolean) || undefined,
      audience_credibility_min: searchParams.get("audience_credibility_min")
        ? Number(searchParams.get("audience_credibility_min"))
        : undefined,
      last_posted_days: searchParams.get("last_posted_days")
        ? Number(searchParams.get("last_posted_days"))
        : undefined,
      has_brand_collabs: searchParams.get("has_brand_collabs") === "true" ? true : undefined,
      gender: (searchParams.get("gender") as InfluencerSearchParams["gender"]) || undefined,
      language: searchParams.get("language") || undefined,
      // NEW: Audit filters
      audit_grade: searchParams.get("audit_grade")?.split(",").filter(Boolean) as any || undefined,
      reels_engagement_min: searchParams.get("reels_engagement_min")
        ? Number(searchParams.get("reels_engagement_min"))
        : undefined,
      reels_save_rate_min: searchParams.get("reels_save_rate_min")
        ? Number(searchParams.get("reels_save_rate_min"))
        : undefined,
      reels_views_to_followers_min: searchParams.get("reels_views_to_followers_min")
        ? Number(searchParams.get("reels_views_to_followers_min"))
        : undefined,
      brand_fit_score_min: searchParams.get("brand_fit_score_min")
        ? Number(searchParams.get("brand_fit_score_min"))
        : undefined,
      authenticity_score_min: searchParams.get("authenticity_score_min")
        ? Number(searchParams.get("authenticity_score_min"))
        : undefined,
      pricing_max: searchParams.get("pricing_max")
        ? Number(searchParams.get("pricing_max"))
        : undefined,
      page: searchParams.get("page") ? Number(searchParams.get("page")) : 1,
      limit: searchParams.get("limit") ? Math.min(Number(searchParams.get("limit")), 100) : 20,
      sort_by: (searchParams.get("sort_by") as InfluencerSearchParams["sort_by"]) || "followers",
      sort_order: (searchParams.get("sort_order") as InfluencerSearchParams["sort_order"]) || "desc",
    };

    const page = params.page || 1;
    const limit = params.limit || 20;
    const offset = (page - 1) * limit;

    // Build query
    let query = supabase.from("influencers").select("*", { count: "exact" }).neq("data_source", "seed");

    // Platform filter
    if (params.platform) {
      query = query.eq("platform", params.platform);
    }

    // Text search (username, full_name, bio)
    if (params.query) {
      const q = params.query.trim();
      // If starts with @, search username exactly
      if (q.startsWith("@")) {
        query = query.ilike("username", `%${q.slice(1)}%`);
      } else if (q.startsWith("#")) {
        // Hashtag search in hashtags JSONB
        query = query.contains("hashtags", [q.slice(1).toLowerCase()]);
      } else {
        // Full-text search on username, full_name, bio
        query = query.or(`username.ilike.%${q}%,full_name.ilike.%${q}%,bio.ilike.%${q}%`);
      }
    }

    // Followers range
    if (params.followers_min !== undefined) {
      query = query.gte("followers", params.followers_min);
    }
    if (params.followers_max !== undefined) {
      query = query.lte("followers", params.followers_max);
    }

    // Engagement range
    if (params.engagement_min !== undefined) {
      query = query.gte("engagement_rate", params.engagement_min);
    }
    if (params.engagement_max !== undefined) {
      query = query.lte("engagement_rate", params.engagement_max);
    }

    // Location
    if (params.country_code) {
      query = query.eq("country_code", params.country_code.toUpperCase());
    }
    if (params.city) {
      query = query.ilike("city", `%${params.city}%`);
    }

    // Contact filters
    if (params.has_email) {
      query = query.not("contact_email", "is", null);
    }
    if (params.has_phone) {
      query = query.not("contact_phone", "is", null);
    }

    // Account type
    if (params.is_business !== undefined) {
      query = query.eq("is_business_account", params.is_business);
    }
    if (params.is_verified !== undefined) {
      query = query.eq("is_verified", params.is_verified);
    }

    // Niches filter (any match) - check if any niche in the array matches
    if (params.niches && params.niches.length > 0) {
      // Build OR conditions - check if niches array contains any of our search niches
      // Each niche needs to be a valid JSON array: ["niche"]
      const orConditions = params.niches
        .map(niche => `niches.cs.["${niche}"]`)
        .join(',');
      query = query.or(orConditions);
    }

    // Audience credibility
    if (params.audience_credibility_min !== undefined) {
      query = query.gte("audience_credibility", params.audience_credibility_min);
    }

    // Last posted
    if (params.last_posted_days !== undefined) {
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - params.last_posted_days);
      query = query.gte("last_posted_at", cutoff.toISOString());
    }

    // Brand collabs
    if (params.has_brand_collabs !== undefined) {
      query = query.eq("has_brand_collabs", params.has_brand_collabs);
    }

    // Gender
    if (params.gender) {
      query = query.eq("gender", params.gender);
    }

    // Language
    if (params.language) {
      query = query.eq("language", params.language);
    }

    // NEW: Audit filters
    if (params.audit_grade && params.audit_grade.length > 0) {
      query = query.in("audit_overall_grade", params.audit_grade);
    }

    if (params.reels_engagement_min !== undefined) {
      query = query.gte("reels_engagement_rate", params.reels_engagement_min);
    }

    if (params.reels_save_rate_min !== undefined) {
      query = query.gte("reels_save_rate", params.reels_save_rate_min);
    }

    if (params.reels_views_to_followers_min !== undefined) {
      query = query.gte("reels_views_to_followers_ratio", params.reels_views_to_followers_min);
    }

    if (params.brand_fit_score_min !== undefined) {
      query = query.gte("audit_brand_fit_score", params.brand_fit_score_min);
    }

    if (params.authenticity_score_min !== undefined) {
      query = query.gte("audit_authenticity_score", params.authenticity_score_min);
    }

    if (params.pricing_max !== undefined) {
      query = query.lte("pricing_rate", params.pricing_max);
    }

    // Sorting
    const sortColumn = params.sort_by || "followers";
    const sortAsc = params.sort_order === "asc";
    query = query.order(sortColumn, { ascending: sortAsc });

    // Pagination
    query = query.range(offset, offset + limit - 1);

    const { data, error, count } = await query;

    if (error) {
      console.error("Search error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const total = count || 0;
    const result: InfluencerSearchResult = {
      data: data || [],
      total,
      page,
      limit,
      total_pages: Math.ceil(total / limit),
    };

    return NextResponse.json(result);
  } catch (err) {
    console.error("Search API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
