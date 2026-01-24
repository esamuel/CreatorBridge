"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type {
  Influencer,
  InfluencerSearchParams,
  InfluencerSearchResult,
} from "@/lib/types/influencer";
import { POPULAR_COUNTRIES } from "@/lib/types/influencer";
import type { List } from "@/lib/types/list";
import { LIST_COLORS } from "@/lib/types/list";
import type { DataSource } from "@/lib/types/data-sources";

// Niche categories with emojis
const NICHE_CATEGORIES = [
  { id: "fashion", label: "Fashion", emoji: "👗" },
  { id: "wellness", label: "Wellness", emoji: "🌿" },
  { id: "lifestyle", label: "Lifestyle", emoji: "🏡" },
  { id: "nutrition", label: "Nutrition", emoji: "🥗" },
  { id: "makeup", label: "Makeup", emoji: "💄" },
  { id: "skincare", label: "Skincare", emoji: "🧴" },
  { id: "haircare", label: "Haircare", emoji: "💇" },
  { id: "cooking", label: "Cooking", emoji: "🍳" },
  { id: "travel", label: "Travel", emoji: "✈️" },
  { id: "dance", label: "Dance", emoji: "💃" },
  { id: "food", label: "Food", emoji: "🍔" },
  { id: "gym", label: "Gym", emoji: "🏋️" },
  { id: "yoga", label: "Yoga", emoji: "🧘" },
  { id: "fitness", label: "Fitness", emoji: "💪" },
  { id: "parenting", label: "Parenting", emoji: "👶" },
  { id: "home", label: "Home Decor", emoji: "🏠" },
  { id: "career", label: "Career", emoji: "💼" },
  { id: "productivity", label: "Productivity", emoji: "📈" },
  { id: "tech", label: "Technology", emoji: "💻" },
  { id: "gadgets", label: "Gadgets", emoji: "📱" },
  { id: "finance", label: "Finance", emoji: "💰" },
  { id: "gaming", label: "Gaming", emoji: "🎮" },
  { id: "comedy", label: "Comedy", emoji: "😂" },
  { id: "entertainment", label: "Entertainment", emoji: "🎬" },
  { id: "music", label: "Music", emoji: "🎵" },
  { id: "art", label: "Art", emoji: "🎨" },
  { id: "photography", label: "Photography", emoji: "📸" },
  { id: "pets", label: "Pets", emoji: "🐕" },
  { id: "crypto", label: "Crypto", emoji: "₿" },
  { id: "sports", label: "Sports", emoji: "⚽" },
];

function formatNumber(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1).replace(/\.0$/, "") + "K";
  return n.toString();
}

export default function SearchPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<InfluencerSearchParams>({
    platform: "instagram",
    sort_by: "followers",
    sort_order: "desc",
  });
  const [results, setResults] = useState<InfluencerSearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [mobileFilters, setMobileFilters] = useState(false);
  const [creatorFiltersOpen, setCreatorFiltersOpen] = useState(false);
  const [audienceFiltersOpen, setAudienceFiltersOpen] = useState(false);

  // Save to List state
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [selectedInfluencer, setSelectedInfluencer] = useState<Influencer | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [lists, setLists] = useState<List[]>([]);
  const [listsLoading, setListsLoading] = useState(false);
  const [instagramSourceId, setInstagramSourceId] = useState<string | null>(null);
  const [dataSourceError, setDataSourceError] = useState<string | null>(null);

  const toggleSelect = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleBulkSave = () => {
    if (selectedIds.length === 0) return;
    setShowSaveModal(true);
  };

  // Fetch lists when modal opens
  useEffect(() => {
    if (showSaveModal && lists.length === 0) {
      setListsLoading(true);
      fetch("/api/lists")
        .then((res) => res.json())
        .then(({ data }) => setLists(data || []))
        .catch(() => { })
        .finally(() => setListsLoading(false));
    }
  }, [showSaveModal, lists.length]);

  useEffect(() => {
    let cancelled = false;
    const ensureInstagramSource = async () => {
      try {
        const res = await fetch("/api/data-sources");
        if (!res.ok) {
          throw new Error("Failed to load data sources");
        }
        const payload = await res.json();
        const sources: DataSource[] = payload.data || [];
        const existing = sources.find((source) => source.provider === "instagram_graph");
        if (existing) {
          if (!cancelled) setInstagramSourceId(existing.id);
          return;
        }

        const createRes = await fetch("/api/data-sources", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            provider: "instagram_graph",
            name: "Instagram Graph",
            platform: "instagram",
          }),
        });
        if (!createRes.ok) {
          throw new Error("Failed to create Instagram data source");
        }
        const createdPayload = await createRes.json();
        if (!cancelled) {
          setInstagramSourceId(createdPayload.data?.id || null);
        }
      } catch (e) {
        if (!cancelled) {
          setDataSourceError(e instanceof Error ? e.message : "Failed to configure Instagram data source");
        }
      }
    };

    ensureInstagramSource();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSaveClick = (influencer: Influencer) => {
    setSelectedInfluencer(influencer);
    setShowSaveModal(true);
  };

  const handleSaveToList = async (listId: string) => {
    const idsToSave = selectedInfluencer ? [selectedInfluencer.id] : selectedIds;
    if (idsToSave.length === 0) return;

    try {
      const res = await fetch(`/api/lists/${listId}/influencers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(idsToSave.map(id => ({ influencer_id: id }))),
      });
      if (!res.ok) throw new Error("Failed to save");
      setShowSaveModal(false);
      setSelectedInfluencer(null);
      setSelectedIds([]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save to list");
    }
  };

  const handleCreateListAndSave = async (name: string, color: string) => {
    try {
      const res = await fetch("/api/lists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, color }),
      });
      if (!res.ok) throw new Error("Failed to create list");
      const { data: newList } = await res.json();
      setLists((prev) => [newList, ...prev]);
      if (selectedInfluencer) {
        await handleSaveToList(newList.id);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create list");
    }
  };

  const doSearch = useCallback(async (params: InfluencerSearchParams) => {
    setLoading(true);
    setError(null);
    setHasSearched(true);
    try {
      const normalizedQuery = (params.query || "").trim();
      const wantsInstagramRemote =
        params.platform === "instagram" &&
        (normalizedQuery.startsWith("@") || normalizedQuery.startsWith("#"));

      if (wantsInstagramRemote) {
        if (!instagramSourceId) {
          throw new Error("Instagram data source is not configured yet.");
        }
        const remoteRes = await fetch("/api/influencers/search/remote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            source_id: instagramSourceId,
            query: normalizedQuery,
            niches: params.niches,
          }),
        });
        if (!remoteRes.ok) {
          const remoteText = await remoteRes.text();
          throw new Error(remoteText || "Instagram search failed");
        }
      }

      const qs = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== "" && v !== null) {
          if (Array.isArray(v)) {
            if (v.length > 0) qs.set(k, v.join(","));
          } else {
            qs.set(k, String(v));
          }
        }
      });
      const res = await fetch(`/api/influencers/search?${qs.toString()}`);
      if (!res.ok) throw new Error("Search failed");
      const data: InfluencerSearchResult = await res.json();
      setResults(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Search failed");
    } finally {
      setLoading(false);
    }
  }, [instagramSourceId]);

  function handleSearch(e?: React.FormEvent) {
    e?.preventDefault();
    doSearch({ ...filters, query, page: 1 });
  }

  function updateFilter<K extends keyof InfluencerSearchParams>(
    key: K,
    value: InfluencerSearchParams[K]
  ) {
    setFilters((f) => ({ ...f, [key]: value }));
  }

  function selectNiche(niche: string) {
    const queryWithHash = `#${niche}`;
    setQuery(queryWithHash);
    updateFilter("niches", [niche]);
    doSearch({ ...filters, niches: [niche], query: queryWithHash, page: 1 });
  }

  function goToPage(page: number) {
    doSearch({ ...filters, query, page });
  }

  function clearFilters() {
    setFilters({
      platform: "instagram",
      sort_by: "followers",
      sort_order: "desc",
    });
    setQuery("");
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col -mx-6 -mt-6">
      {/* Top Search Bar */}
      <div className="border-b border-zinc-200 bg-white px-6 py-4 dark:border-white/10 dark:bg-zinc-900">
        <form onSubmit={handleSearch} className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-3">
            {/* Platform selector */}
            <div className="relative">
              <select
                value={filters.platform || "instagram"}
                onChange={(e) => updateFilter("platform", e.target.value as InfluencerSearchParams["platform"])}
                className="h-11 appearance-none rounded-xl border border-zinc-200 bg-white pl-10 pr-8 text-sm font-medium outline-none focus:border-emerald-400 dark:border-white/10 dark:bg-zinc-800"
              >
                <option value="instagram">Instagram</option>
                <option value="tiktok">TikTok</option>
                <option value="youtube">YouTube</option>
              </select>
              <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
                {filters.platform === "instagram" && <InstagramIcon />}
                {filters.platform === "tiktok" && <TikTokIcon />}
                {filters.platform === "youtube" && <YouTubeIcon />}
              </div>
            </div>

            {/* Search input */}
            <div className="relative flex-1 min-w-[280px]">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter Keywords #Hashtags or @username"
                className="h-11 w-full rounded-xl border border-zinc-200 bg-white pl-10 pr-4 text-sm outline-none focus:border-emerald-400 dark:border-white/10 dark:bg-zinc-800"
              />
              <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            </div>

            {/* Search button */}
            <button
              type="submit"
              disabled={loading}
              className="h-11 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-8 text-sm font-semibold text-white shadow-sm hover:from-emerald-600 hover:to-teal-600 disabled:opacity-60"
            >
              {loading ? "Searching..." : "Search"}
            </button>
          </div>

          {/* Credits + Quick filters row */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-zinc-600 dark:text-zinc-400">19 Search Credits Left</span>
              <span className="text-emerald-600 dark:text-emerald-400 cursor-pointer hover:underline font-medium">- Buy More</span>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <Toggle
                  checked={filters.has_email === true}
                  onChange={(v) => updateFilter("has_email", v || undefined)}
                />
                <span className="text-zinc-700 dark:text-zinc-300">Ready to Reach Out</span>
              </label>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <Toggle
                  checked={filters.has_brand_collabs === true}
                  onChange={(v) => updateFilter("has_brand_collabs", v || undefined)}
                />
                <span className="text-zinc-700 dark:text-zinc-300">Brand Collaborators</span>
              </label>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <Toggle
                  checked={filters.is_business === true}
                  onChange={(v) => updateFilter("is_business", v || undefined)}
                />
                <span className="text-zinc-700 dark:text-zinc-300">Business Accounts</span>
              </label>

              <div className="flex items-center gap-2 text-sm">
                <span className="text-zinc-500">Sort By</span>
                <select
                  value={`${filters.sort_by}-${filters.sort_order}`}
                  onChange={(e) => {
                    const [sortBy, sortOrder] = e.target.value.split("-") as [
                      InfluencerSearchParams["sort_by"],
                      InfluencerSearchParams["sort_order"]
                    ];
                    updateFilter("sort_by", sortBy);
                    updateFilter("sort_order", sortOrder);
                  }}
                  className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-sm outline-none dark:border-white/10 dark:bg-zinc-800"
                >
                  <option value="followers-desc">Follower Size</option>
                  <option value="engagement_rate-desc">Engagement Rate</option>
                  <option value="last_posted_at-desc">Recently Active</option>
                </select>
              </div>
            </div>
          </div>

          {dataSourceError && (
            <p className="text-xs text-rose-600 dark:text-rose-400">
              Instagram provider not ready: {dataSourceError}
            </p>
          )}
        </form>
      </div>

      <div className="flex min-h-0 flex-1">
        {/* Left Sidebar Filters */}
        <aside className={`${mobileFilters ? "fixed inset-0 z-50 block bg-black/50" : "hidden lg:block"} w-72 flex-shrink-0`}>
          <div className={`${mobileFilters ? "ml-0 h-full w-80 max-w-full" : ""} h-full overflow-y-auto border-r border-zinc-200 bg-zinc-50 dark:border-white/10 dark:bg-zinc-900/50`}>
            <div className="p-4">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-zinc-900 dark:text-white">Filters</h2>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="text-xs font-medium text-emerald-600 hover:text-emerald-700 dark:text-emerald-400"
                  >
                    Clear All
                  </button>
                  {mobileFilters && (
                    <button onClick={() => setMobileFilters(false)} className="text-zinc-500 lg:hidden">
                      <span className="sr-only">Close</span>
                      ✕
                    </button>
                  )}
                </div>
              </div>

              {/* Basic Filters */}
              <div className="space-y-4">
                <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Basic Filters</p>

                {/* Location */}
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">Location</label>
                  <select
                    value={filters.country_code || ""}
                    onChange={(e) => updateFilter("country_code", e.target.value || undefined)}
                    className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-emerald-400 dark:border-white/10 dark:bg-zinc-800"
                  >
                    <option value="">Creator Location</option>
                    {POPULAR_COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>{c.name}</option>
                    ))}
                  </select>
                </div>

                {/* Engagement Rate */}
                <div>
                  <label className="mb-1.5 flex items-center justify-between text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    <span>Engagement Rate</span>
                    <span className="text-emerald-600">{filters.engagement_min || 0}% - 100%</span>
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="20"
                    step="0.5"
                    value={filters.engagement_min || 0}
                    onChange={(e) => updateFilter("engagement_min", Number(e.target.value) || undefined)}
                    className="w-full accent-emerald-500"
                  />
                </div>

                {/* Followers */}
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">Followers</label>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={filters.followers_min || ""}
                      onChange={(e) => updateFilter("followers_min", e.target.value ? Number(e.target.value) : undefined)}
                      className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm outline-none dark:border-white/10 dark:bg-zinc-800"
                    >
                      <option value="">MIN</option>
                      <option value="1000">1K</option>
                      <option value="5000">5K</option>
                      <option value="10000">10K</option>
                      <option value="50000">50K</option>
                      <option value="100000">100K</option>
                      <option value="500000">500K</option>
                      <option value="1000000">1M</option>
                    </select>
                    <select
                      value={filters.followers_max || ""}
                      onChange={(e) => updateFilter("followers_max", e.target.value ? Number(e.target.value) : undefined)}
                      className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm outline-none dark:border-white/10 dark:bg-zinc-800"
                    >
                      <option value="">MAX</option>
                      <option value="10000">10K</option>
                      <option value="50000">50K</option>
                      <option value="100000">100K</option>
                      <option value="500000">500K</option>
                      <option value="1000000">1M</option>
                      <option value="10000000">10M</option>
                    </select>
                  </div>
                </div>

                {/* Contact Details */}
                <div>
                  <label className="mb-1.5 flex items-center gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Contact Details <span className="text-emerald-500">🔓</span>
                  </label>
                  <select
                    value={filters.has_email ? "email" : ""}
                    onChange={(e) => updateFilter("has_email", e.target.value === "email" ? true : undefined)}
                    className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm outline-none dark:border-white/10 dark:bg-zinc-800"
                  >
                    <option value="">With Specific Contact Details</option>
                    <option value="email">Has Email</option>
                  </select>
                </div>
              </div>

              {/* Creator Advanced Filters */}
              <div className="mt-6 border-t border-zinc-200 pt-4 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setCreatorFiltersOpen(!creatorFiltersOpen)}
                  className="flex w-full items-center justify-between"
                >
                  <div>
                    <span className="text-sm font-semibold text-zinc-900 dark:text-white">Creator</span>
                    <p className="text-xs text-zinc-500">Advanced Filters</p>
                  </div>
                  <ChevronIcon open={creatorFiltersOpen} />
                </button>

                {creatorFiltersOpen && (
                  <div className="mt-4 space-y-4">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">Last Posted</label>
                      <select
                        value={filters.last_posted_days || ""}
                        onChange={(e) => updateFilter("last_posted_days", e.target.value ? Number(e.target.value) : undefined)}
                        className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm outline-none dark:border-white/10 dark:bg-zinc-800"
                      >
                        <option value="">Select an option</option>
                        <option value="7">Last 7 days</option>
                        <option value="30">Last 30 days</option>
                        <option value="90">Last 90 days</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">Creator Gender</label>
                      <select
                        value={filters.gender || ""}
                        onChange={(e) => updateFilter("gender", (e.target.value as InfluencerSearchParams["gender"]) || undefined)}
                        className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm outline-none dark:border-white/10 dark:bg-zinc-800"
                      >
                        <option value="">Any Gender</option>
                        <option value="female">Female</option>
                        <option value="male">Male</option>
                        <option value="other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">Language</label>
                      <select
                        value={filters.language || ""}
                        onChange={(e) => updateFilter("language", e.target.value || undefined)}
                        className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm outline-none dark:border-white/10 dark:bg-zinc-800"
                      >
                        <option value="">Any Language</option>
                        <option value="en">English</option>
                        <option value="es">Spanish</option>
                        <option value="fr">French</option>
                        <option value="de">German</option>
                        <option value="pt">Portuguese</option>
                        <option value="he">Hebrew</option>
                        <option value="ar">Arabic</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>

              {/* Audience Advanced Filters */}
              <div className="mt-6 border-t border-zinc-200 pt-4 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setAudienceFiltersOpen(!audienceFiltersOpen)}
                  className="flex w-full items-center justify-between"
                >
                  <div>
                    <span className="text-sm font-semibold text-zinc-900 dark:text-white flex items-center gap-1">
                      Audience <span className="text-emerald-500">🔓</span>
                    </span>
                    <p className="text-xs text-zinc-500">Advanced Filters</p>
                  </div>
                  <ChevronIcon open={audienceFiltersOpen} />
                </button>

                {audienceFiltersOpen && (
                  <div className="mt-4 space-y-4">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">Audience Credibility</label>
                      <select
                        value={filters.audience_credibility_min || ""}
                        onChange={(e) => updateFilter("audience_credibility_min", e.target.value ? Number(e.target.value) : undefined)}
                        className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm outline-none dark:border-white/10 dark:bg-zinc-800"
                      >
                        <option value="">Any Credibility</option>
                        <option value="50">50%+</option>
                        <option value="70">70%+</option>
                        <option value="80">80%+</option>
                        <option value="90">90%+</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>

              {/* Apply button for mobile */}
              <button
                type="button"
                onClick={() => {
                  setMobileFilters(false);
                  handleSearch();
                }}
                className="mt-6 h-10 w-full rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-sm font-semibold text-white lg:hidden"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto bg-zinc-50/50 p-6 dark:bg-zinc-950">
          {/* Mobile filter button */}
          <button
            type="button"
            onClick={() => setMobileFilters(true)}
            className="mb-4 inline-flex h-9 items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-700 lg:hidden dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-300"
          >
            <FilterIcon className="h-4 w-4" />
            Filters
          </button>

          {error && (
            <div className="mb-4 flex items-center justify-between rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => {
                  setHasSearched(false);
                  setResults(null);
                  setError(null);
                }}
                className="ml-4 font-medium underline hover:text-red-800 dark:hover:text-red-200"
              >
                Back to discovery
              </button>
            </div>
          )}

          {/* Niche Discovery Mode */}
          {!hasSearched && !loading && (
            <div className="mx-auto max-w-4xl py-8">
              <div className="mb-8 text-center">
                <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">
                  What type of influencers are you looking for?
                </h2>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                  Start by picking a category. We&apos;ll help you find the right creators in just a few clicks.
                </p>
              </div>

              <div className="flex flex-wrap justify-center gap-3">
                {NICHE_CATEGORIES.map((niche) => (
                  <button
                    key={niche.id}
                    type="button"
                    onClick={() => selectNiche(niche.id)}
                    className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-700 shadow-sm transition-all hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 hover:shadow dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:border-emerald-500/50 dark:hover:bg-emerald-500/10"
                  >
                    <span className="text-lg">{niche.emoji}</span>
                    <span>{niche.label}</span>
                  </button>
                ))}
              </div>

              <div className="mt-12 text-center">
                <a
                  href="#"
                  className="inline-flex items-center gap-2 text-sm font-medium text-emerald-600 hover:text-emerald-700 dark:text-emerald-400"
                >
                  <PlayIcon />
                  Watch how this works to find influencers in minutes.
                </a>
              </div>
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div className="flex items-center justify-center py-20">
              <div className="flex items-center gap-3 text-zinc-500">
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
                <span>Searching creators...</span>
              </div>
            </div>
          )}

          {/* Results */}
          {hasSearched && !loading && results && (
            <>
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  <span className="font-semibold text-zinc-900 dark:text-white">
                    {results.total.toLocaleString()}
                  </span>{" "}
                  creators found
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setHasSearched(false);
                    setResults(null);
                  }}
                  className="text-sm text-emerald-600 hover:underline dark:text-emerald-400"
                >
                  ← Back to discovery
                </button>
              </div>

              {results.data.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-zinc-200 bg-white py-16 text-center dark:border-white/10 dark:bg-zinc-800/50">
                  <div className="text-4xl">🔍</div>
                  <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
                    No creators match your filters. Try broadening your search.
                  </p>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {results.data.map((inf) => (
                    <InfluencerCard
                      key={inf.id}
                      influencer={inf}
                      selected={selectedIds.includes(inf.id)}
                      onToggle={() => toggleSelect(inf.id)}
                      onSave={() => handleSaveClick(inf)}
                      onViewReport={() => router.push(`/app/report/${inf.id}`)}
                    />
                  ))}
                </div>
              )}

              {/* Bulk Action Bar */}
              {selectedIds.length > 0 && (
                <div className="fixed bottom-8 left-1/2 z-50 -translate-x-1/2 animate-in fade-in slide-in-from-bottom-4">
                  <div className="flex items-center gap-4 rounded-2xl bg-zinc-900 px-6 py-4 shadow-2xl dark:bg-white">
                    <div className="text-sm font-semibold text-white dark:text-zinc-900">
                      {selectedIds.length} creators selected
                    </div>
                    <div className="h-4 w-px bg-zinc-700 dark:bg-zinc-200" />
                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleBulkSave}
                        className="flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-emerald-600"
                      >
                        <BookmarkIcon />
                        Save to List
                      </button>
                      <button
                        onClick={() => setSelectedIds([])}
                        className="px-3 py-2 text-sm font-medium text-zinc-400 hover:text-white dark:text-zinc-500 dark:hover:text-zinc-900"
                      >
                        Clear
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Pagination */}
              {results.total_pages > 1 && (
                <div className="mt-6 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => goToPage(results.page - 1)}
                    disabled={results.page <= 1 || loading}
                    className="inline-flex h-9 items-center justify-center rounded-lg border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-700 disabled:opacity-50 dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-300"
                  >
                    Previous
                  </button>
                  <span className="px-4 text-sm text-zinc-600 dark:text-zinc-400">
                    Page {results.page} of {results.total_pages}
                  </span>
                  <button
                    type="button"
                    onClick={() => goToPage(results.page + 1)}
                    disabled={results.page >= results.total_pages || loading}
                    className="inline-flex h-9 items-center justify-center rounded-lg border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-700 disabled:opacity-50 dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-300"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Save to List Modal */}
      {showSaveModal && (selectedInfluencer || selectedIds.length > 0) && (
        <SaveToListModal
          influencer={selectedInfluencer}
          count={selectedIds.length}
          lists={lists}
          loading={listsLoading}
          onClose={() => { setShowSaveModal(false); setSelectedInfluencer(null); }}
          onSave={handleSaveToList}
          onCreate={handleCreateListAndSave}
        />
      )}
    </div>
  );
}

// Save to List Modal Component
function SaveToListModal({
  influencer,
  count,
  lists,
  loading,
  onClose,
  onSave,
  onCreate,
}: {
  influencer: Influencer | null;
  count: number;
  lists: List[];
  loading: boolean;
  onClose: () => void;
  onSave: (listId: string) => void;
  onCreate: (name: string, color: string) => void;
}) {
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newColor, setNewColor] = useState(LIST_COLORS[0].value);
  const [saving, setSaving] = useState(false);

  const handleSave = async (listId: string) => {
    setSaving(true);
    await onSave(listId);
    setSaving(false);
  };

  const handleCreate = async () => {
    if (!newName.trim()) return;
    setSaving(true);
    await onCreate(newName, newColor);
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="absolute inset-0" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:bg-zinc-800">
        <h2 className="text-xl font-bold text-zinc-900 dark:text-white">Save to List</h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          {influencer ? (
            <>Save <span className="font-medium text-zinc-900 dark:text-white">@{influencer.username}</span> to a list</>
          ) : (
            <>Save <span className="font-medium text-zinc-900 dark:text-white">{count} creators</span> to a list</>
          )}
        </p>

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
          </div>
        ) : showCreate ? (
          <div className="mt-4 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">List Name</label>
              <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g., Fashion Influencers" className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-4 text-sm outline-none focus:border-emerald-400 dark:border-white/10 dark:bg-zinc-900" autoFocus />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">Color</label>
              <div className="flex gap-2">
                {LIST_COLORS.map((c) => (
                  <button key={c.value} type="button" onClick={() => setNewColor(c.value)} className={`h-7 w-7 rounded-full ${newColor === c.value ? "ring-2 ring-offset-2 ring-zinc-400" : ""}`} style={{ backgroundColor: c.value }} />
                ))}
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setShowCreate(false)} className="flex-1 rounded-xl border border-zinc-200 py-2.5 text-sm font-medium text-zinc-700 dark:border-white/10 dark:text-zinc-300">Back</button>
              <button onClick={handleCreate} disabled={!newName.trim() || saving} className="flex-1 rounded-xl bg-emerald-500 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{saving ? "Creating..." : "Create & Save"}</button>
            </div>
          </div>
        ) : (
          <div className="mt-4">
            {lists.length === 0 ? (
              <div className="py-6 text-center">
                <p className="text-sm text-zinc-500 dark:text-zinc-400">No lists yet. Create your first one!</p>
              </div>
            ) : (
              <div className="max-h-60 space-y-2 overflow-y-auto">
                {lists.map((list) => (
                  <button key={list.id} onClick={() => handleSave(list.id)} disabled={saving} className="flex w-full items-center gap-3 rounded-xl border border-zinc-200 p-3 text-left transition-colors hover:bg-zinc-50 disabled:opacity-50 dark:border-white/10 dark:hover:bg-white/5">
                    <div className="h-10 w-10 rounded-lg" style={{ backgroundColor: `${list.color}20` }}>
                      <div className="flex h-full w-full items-center justify-center">
                        <div className="h-4 w-4 rounded" style={{ backgroundColor: list.color }} />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-zinc-900 dark:text-white truncate">{list.name}</div>
                      <div className="text-xs text-zinc-500">{list.influencer_count || 0} creators</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
            <button onClick={() => setShowCreate(true)} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-zinc-200 py-3 text-sm font-medium text-zinc-600 transition-colors hover:border-emerald-300 hover:text-emerald-600 dark:border-white/10 dark:text-zinc-400 dark:hover:border-emerald-500/50 dark:hover:text-emerald-400">
              <PlusCircleIcon /> Create New List
            </button>
          </div>
        )}

        <button onClick={onClose} className="absolute right-4 top-4 rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-white/10">
          <CloseIcon />
        </button>
      </div>
    </div>
  );
}

function PlusCircleIcon() {
  return <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
}

function CloseIcon() {
  return <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>;
}

// Toggle Component
function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 rounded-full transition-colors ${checked ? "bg-emerald-500" : "bg-zinc-200 dark:bg-zinc-700"
        }`}
    >
      <span
        className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${checked ? "translate-x-5" : "translate-x-0"
          }`}
      />
    </button>
  );
}

// Influencer Card Component - Matches reference design
function InfluencerCard({
  influencer: inf,
  selected,
  onToggle,
  onSave,
  onViewReport
}: {
  influencer: Influencer;
  selected: boolean;
  onToggle: () => void;
  onSave: () => void;
  onViewReport: () => void
}) {

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition-all hover:shadow-lg dark:border-white/10 dark:bg-zinc-800/50">
      {/* Checkbox */}
      <div className="absolute right-4 top-4">
        <input
          type="checkbox"
          checked={selected}
          onChange={onToggle}
          className="h-5 w-5 rounded border-zinc-300 text-emerald-500 focus:ring-emerald-500 cursor-pointer"
        />
      </div>

      {/* Header: Avatar + Name */}
      <div className="flex items-center gap-3">
        <div className="relative h-16 w-16 flex-shrink-0">
          <div className="h-full w-full overflow-hidden rounded-full bg-gradient-to-br from-zinc-100 to-zinc-200 dark:from-zinc-700 dark:to-zinc-800">
            {inf.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={inf.avatar_url} alt={inf.username} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-xl font-bold text-zinc-400">
                {inf.username[0]?.toUpperCase()}
              </div>
            )}
          </div>
          {/* Platform icon */}
          <div className="absolute -bottom-1 -left-1 flex h-6 w-6 items-center justify-center rounded-full bg-white shadow-sm dark:bg-zinc-800">
            {inf.platform?.toLowerCase() === "youtube" && <YouTubeIcon />}
            {inf.platform?.toLowerCase() === "tiktok" && <TikTokIcon />}
            {(inf.platform?.toLowerCase() === "instagram" || !inf.platform) && <InstagramIcon />}
          </div>
        </div>

        <div className="min-w-0 flex-1 pr-6">
          <h3 className="truncate text-base font-bold tracking-wide text-zinc-900 uppercase dark:text-white">
            {inf.full_name || inf.username}
          </h3>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">@{inf.username}</p>
        </div>
      </div>

      {/* Creator Badge */}
      <div className="mt-3">
        <span className="inline-block rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-700 dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-300">
          Creator
        </span>
      </div>

      {/* Bio */}
      {inf.bio && (
        <p className="mt-3 line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">
          {inf.bio}
        </p>
      )}

      {/* Avg Likes */}
      <div className="mt-3 flex items-center gap-2 text-sm">
        <span className="text-red-500">❤️</span>
        <span className="text-zinc-600 dark:text-zinc-400">Avg Likes :</span>
        <span className="font-semibold text-zinc-900 dark:text-white">{formatNumber(inf.avg_likes)}</span>
      </div>

      {/* Stats Grid */}
      <div className="mt-4 grid grid-cols-2 divide-x divide-zinc-200 rounded-xl border border-zinc-200 dark:divide-white/10 dark:border-white/10">
        <div className="p-3 text-center">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Followers</div>
          <div className="mt-1 text-2xl font-bold text-zinc-900 dark:text-white">{formatNumber(inf.followers)}</div>
        </div>
        <div className="p-3 text-center">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Engagement</div>
          <div className="mt-1 text-2xl font-bold text-emerald-600 dark:text-emerald-400">{inf.engagement_rate.toFixed(2)}%</div>
        </div>
      </div>

      {/* Upgrade to view contacts */}
      {!inf.contact_email ? (
        <button className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-50 py-3 text-sm text-zinc-600 transition-colors hover:bg-zinc-100 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800">
          <span className="text-yellow-500">⚡</span>
          Upgrade to view contacts
        </button>
      ) : (
        <div className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-emerald-50 py-3 text-sm text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
          <span>✉️</span>
          {inf.contact_email}
        </div>
      )}

      {/* Similar Influencers */}
      <button className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-white py-3 text-sm font-medium text-indigo-600 transition-colors hover:bg-indigo-50 dark:border-indigo-500/30 dark:bg-transparent dark:text-indigo-400 dark:hover:bg-indigo-500/10">
        <SimilarIcon />
        Similar Influencers
      </button>

      {/* Action Buttons */}
      <div className="mt-3 grid grid-cols-2 gap-3">
        <button onClick={onSave} className="flex items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white py-3 text-sm font-medium text-zinc-700 transition-colors hover:bg-emerald-50 hover:border-emerald-200 hover:text-emerald-700 dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-emerald-500/10 dark:hover:text-emerald-400">
          <BookmarkIcon />
          Save
        </button>
        <button onClick={onViewReport} className="flex items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white py-3 text-sm font-medium text-zinc-700 transition-colors hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-700 dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-indigo-500/10 dark:hover:text-indigo-400">
          <ReportIcon />
          View Report
        </button>
      </div>
    </div>
  );
}

// Icons
function SearchIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  );
}

function FilterIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
    </svg>
  );
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg className={`h-4 w-4 text-zinc-500 transition-transform ${open ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg className="h-5 w-5 text-pink-500" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
      <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64 2.93 2.93 0 01.88.13V9.4a6.84 6.84 0 00-1-.05A6.33 6.33 0 005 20.1a6.34 6.34 0 0010.86-4.43v-7a8.16 8.16 0 004.77 1.52v-3.4a4.85 4.85 0 01-1-.1z" />
    </svg>
  );
}

function YouTubeIcon() {
  return (
    <svg className="h-5 w-5 text-red-500" viewBox="0 0 24 24" fill="currentColor">
      <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

function SimilarIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
  );
}

function BookmarkIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
    </svg>
  );
}

function ReportIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  );
}
