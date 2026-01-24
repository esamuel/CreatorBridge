"use client";

import AuditTab from "@/components/audit/AuditTab";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import type { InfluencerReport } from "@/lib/types/report";
import type { List } from "@/lib/types/list";
import { LIST_COLORS } from "@/lib/types/list";

import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend,
} from "recharts";

export default function ReportPage() {
  const params = useParams();
  const influencerId = params.id as string;

  const [report, setReport] = useState<InfluencerReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [similarInfluencers, setSimilarInfluencers] = useState<any[]>([]);
  const [similarLoading, setSimilarLoading] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [lists, setLists] = useState<List[]>([]);
  const [listsLoading, setListsLoading] = useState(false);

  const fetchLists = useCallback(async () => {
    try {
      setListsLoading(true);
      const res = await fetch("/api/lists");
      if (!res.ok) throw new Error("Failed to fetch lists");
      const { data } = await res.json();
      setLists(data || []);
    } catch (e) {
      console.error("Failed to load lists", e);
    } finally {
      setListsLoading(false);
    }
  }, []);

  const handleSaveToList = async (listId: string) => {
    try {
      const res = await fetch(`/api/lists/${listId}/influencers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ influencer_id: influencerId }),
      });

      if (!res.ok) throw new Error("Failed to save to list");

      // Success feedback (could be a toast, using alert for simple MVP or just close modal)
      setShowSaveModal(false);
      alert("Successfully saved to list!");
    } catch (e) {
      alert("Failed to save to list. Please try again.");
      console.error(e);
    }
  };

  const openSaveModal = () => {
    fetchLists();
    setShowSaveModal(true);
  };

  const fetchReport = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/reports/${influencerId}`);
      if (!res.ok) throw new Error("Failed to fetch report");
      const { data } = await res.json();
      setReport(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load report");
    } finally {
      setLoading(false);
    }
  }, [influencerId]);

  const fetchSimilarInfluencers = useCallback(async () => {
    try {
      setSimilarLoading(true);
      const res = await fetch(`/api/influencers/${influencerId}/similar`);
      if (!res.ok) throw new Error("Failed to fetch similar influencers");
      const { data } = await res.json();
      setSimilarInfluencers(data || []);
    } catch (e) {
      console.error("Failed to load similar influencers:", e);
      setSimilarInfluencers([]);
    } finally {
      setSimilarLoading(false);
    }
  }, [influencerId]);

  useEffect(() => {
    fetchReport();
    fetchSimilarInfluencers();
  }, [fetchReport, fetchSimilarInfluencers]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex items-center gap-3 text-zinc-500">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
          <span className="text-lg">Generating report...</span>
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <h2 className="text-xl font-semibold text-zinc-900 dark:text-white">Report not found</h2>
        <p className="mt-2 text-zinc-500">{error || "Unable to load report data"}</p>
        <Link href="/app/search" className="mt-4 text-emerald-600 hover:underline">← Back to search</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 pb-12">
      {/* Back button */}
      <Link href="/app/search" className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300">
        <BackIcon /> Back to Search
      </Link>

      {/* Profile Header */}
      <ProfileHeader report={report} onSave={openSaveModal} />

      {/* Disqualification Signs (Risk Analysis) - Only show if we have a score */}
      {report.metrics.credibility_score > 0 && <DisqualificationSignsSection report={report} />}

      {/* Highlights - Only show if valid numbers */}
      {report.highlights.total_posts > 0 && <HighlightsSection report={report} />}

      {/* Hashtags & Mentions */}
      {(report.hashtags?.length > 0 || report.top_mentions?.length > 0 || report.top_interests?.length > 0) && (
        <HashtagsMentionsSection report={report} />
      )}

      {/* Audience Details */}
      {(report.audience?.age_groups?.length > 0 || report.audience?.countries?.length > 0 || report.follower_history?.length > 0) && (
        <section className="space-y-6">
          <div className="h-3 rounded-full bg-gradient-to-r from-amber-100 to-amber-50 dark:from-amber-500/20 dark:to-transparent" />
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">Audience Details</h2>

          {/* Follower Types */}
          {report.follower_types?.real_followers > 0 && <FollowerTypesSection report={report} />}

          {/* Follower Growth Chart */}
          {report.follower_history?.length > 0 && <FollowerGrowthChart report={report} />}

          {/* Age & Gender */}
          {report.audience.age_groups?.length > 0 && <AgeGenderChart report={report} />}

          {/* Ethnicities */}
          {report.audience.ethnicities?.length > 0 && <EthnicitiesChart report={report} />}

          {/* Location */}
          {(report.audience.countries?.length > 0 || report.audience.cities?.length > 0) && <LocationSection report={report} />}

          {/* Languages */}
          {report.audience.languages?.length > 0 && <LanguagesSection report={report} />}

          {/* Notable Followers */}
          {report.notable_followers?.length > 0 && <NotableFollowersSection report={report} />}
        </section>
      )}

      {/* Audit Section */}
      <section className="space-y-6">
        <div className="h-3 rounded-full bg-gradient-to-r from-emerald-100 to-emerald-50 dark:from-emerald-500/20 dark:to-transparent" />
        <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">Influencer Audit</h2>
        <AuditTab influencerId={influencerId} />
      </section>

      {/* Similar Influencers */}
      <SimilarInfluencersSection
        influencers={similarInfluencers}
        loading={similarLoading}
      />

      {/* Save Modal */}
      {showSaveModal && (
        <SaveToListModal
          lists={lists}
          loading={listsLoading}
          onClose={() => setShowSaveModal(false)}
          onSave={handleSaveToList}
        />
      )}
    </div>
  );
}

// Profile Header Component
function ProfileHeader({ report, onSave }: { report: InfluencerReport; onSave: () => void }) {
  return (
    <div className="flex flex-col gap-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-white/10 dark:bg-zinc-800/50">
      <div className="flex items-center gap-4">
        <div className="relative">
          <div className="h-20 w-20 overflow-hidden rounded-full bg-gradient-to-br from-pink-400 to-purple-500">
            {report.profile.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={report.profile.avatar_url} alt={report.profile.username} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-2xl font-bold text-white">
                {report.profile.username[0]?.toUpperCase()}
              </div>
            )}
          </div>
          <div className="absolute -bottom-1 -left-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-pink-500 to-purple-500 dark:border-zinc-800">
            <InstagramIcon className="h-4 w-4 text-white" />
          </div>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-zinc-900 dark:text-white">{report.profile.full_name}</h1>
            {report.profile.verified && <VerifiedIcon />}
          </div>
          <p className="text-zinc-500">@{report.profile.username}</p>
        </div>
      </div>

      <div className="flex items-center gap-8">
        <div className="flex gap-8">
          <MetricBox label="FOLLOWERS" value={formatNumber(report.metrics.followers)} subValue={`${report.metrics.followers_growth}% ▲`} subColor="text-emerald-500" />
          <MetricBox label="ENGAGEMENT RATE" value={`${report.metrics.engagement_rate.toFixed(1)}%`} />
          <MetricBox label="CREDIBILITY SCORE" value={`${report.metrics.credibility_score.toFixed(2)}%`} valueColor="text-emerald-500" />
        </div>

        <button
          onClick={onSave}
          className="ml-4 flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-600 shadow-sm hover:border-indigo-300 hover:text-indigo-600 dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:border-indigo-500/50 dark:hover:text-indigo-400"
          title="Save to List"
        >
          <BookmarkIcon />
        </button>
      </div>
    </div>
  );
}

function MetricBox({ label, value, subValue, subColor, valueColor }: { label: string; value: string; subValue?: string; subColor?: string; valueColor?: string }) {
  return (
    <div className="text-center">
      <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">{label}</div>
      <div className={`text-2xl font-bold ${valueColor || "text-zinc-900 dark:text-white"}`}>
        {value}
        {subValue && <span className={`ml-1 text-sm ${subColor || "text-zinc-400"}`}>{subValue}</span>}
      </div>
    </div>
  );
}

// Highlights Section
function HighlightsSection({ report }: { report: InfluencerReport }) {
  return (
    <section className="space-y-4">
      <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-500">Highlights</h2>
      <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <StatCard icon={<PostsIcon />} label="TOTAL POSTS" value={report.highlights.total_posts.toString()} iconBg="bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400" />
        <StatCard icon={<HeartIcon />} label="AVERAGE LIKES" value={formatNumber(report.highlights.avg_likes)} iconBg="bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400" />
        <StatCard icon={<CommentIcon />} label="AVERAGE COMMENTS" value={formatNumber(report.highlights.avg_comments)} iconBg="bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400" />
        <StatCard icon={<ReelIcon />} label="AVERAGE REEL VIEWS" value={formatNumber(report.highlights.avg_reel_views)} iconBg="bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400" />
        <StatCard icon={<SponsoredIcon />} label="SPONSORED PERFORMANCE" value={`${report.highlights.sponsored_performance}%`} iconBg="bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400" />
      </div>
    </section>
  );
}

function StatCard({ icon, label, value, iconBg }: { icon: React.ReactNode; label: string; value: string; iconBg: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-zinc-800/50">
      <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${iconBg}`}>{icon}</div>
      <div>
        <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">{label}</div>
        <div className="text-xl font-bold text-zinc-900 dark:text-white">{value}</div>
      </div>
    </div>
  );
}

// Hashtags & Mentions Section
function HashtagsMentionsSection({ report }: { report: InfluencerReport }) {
  return (
    <section className="space-y-6">
      {/* Hashtags */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-500">Hashtags</h2>
        <div className="flex flex-wrap gap-2">
          {report.hashtags.map((tag, index) => (
            <span key={`${tag}-${index}`} className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-300">{tag}</span>
          ))}
        </div>
      </div>

      {/* Top Mentions */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-500">Top Mentions</h2>
        <div className="flex flex-wrap gap-2">
          {report.top_mentions.map((mention) => (
            <a key={mention.username} href={mention.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-600">
              {mention.username} <ExternalLinkIcon />
            </a>
          ))}
        </div>
      </div>

      {/* Top Interests */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-500">Top Interests</h2>
        <div className="flex flex-wrap gap-2">
          {report.top_interests.map((interest, index) => (
            <span key={`${interest}-${index}`} className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-300">{interest}</span>
          ))}
        </div>
      </div>
    </section>
  );
}

// Follower Types Section
function FollowerTypesSection({ report }: { report: InfluencerReport }) {
  const types = [
    { label: "REAL FOLLOWERS", value: report.follower_types.real_followers, icon: <RealFollowersIcon />, bg: "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20" },
    { label: "INFLUENCERS", value: report.follower_types.influencers, icon: <InfluencersIcon />, bg: "bg-violet-100 text-violet-600 dark:bg-violet-500/20" },
    { label: "MASS FOLLOWERS", value: report.follower_types.mass_followers, icon: <MassFollowersIcon />, bg: "bg-amber-100 text-amber-600 dark:bg-amber-500/20" },
    { label: "SUSPICIOUS", value: report.follower_types.suspicious, icon: <SuspiciousIcon />, bg: "bg-red-100 text-red-600 dark:bg-red-500/20" },
  ];

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-500">Follower Types</h3>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {types.map((t) => (
          <div key={t.label} className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-zinc-800/50">
            <div className={`flex h-12 w-12 items-center justify-center rounded-full ${t.bg}`}>{t.icon}</div>
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">{t.label}</div>
              <div className="text-2xl font-bold text-zinc-900 dark:text-white">{t.value}%</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Follower Growth Chart
function FollowerGrowthChart({ report }: { report: InfluencerReport }) {
  const data = report.follower_history.map((h) => ({
    date: new Date(h.date).toLocaleDateString("en-US", { month: "short", year: "numeric" }),
    followers: h.followers,
  }));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="inline-block rounded bg-indigo-100 px-2 py-1 text-sm font-bold uppercase tracking-wider text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">Followers</h3>
        <span className="text-sm text-emerald-500">▲ {report.metrics.followers_growth}% this month</span>
      </div>
      <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-white/10 dark:bg-zinc-800/50">
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#9ca3af" />
            <YAxis tickFormatter={(v) => formatNumber(v)} tick={{ fontSize: 12 }} stroke="#9ca3af" />
            <Tooltip formatter={(v: number) => [formatNumber(v), "Followers"]} />
            <Line type="monotone" dataKey="followers" stroke="#22c55e" strokeWidth={2} dot={{ fill: "#22c55e", r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// Age & Gender Chart
function AgeGenderChart({ report }: { report: InfluencerReport }) {
  const data = report.audience.age_groups.map((g) => ({
    range: g.range,
    Female: g.female,
    Male: g.male,
  }));

  return (
    <div className="space-y-3">
      <h3 className="inline-block rounded bg-indigo-100 px-2 py-1 text-sm font-bold uppercase tracking-wider text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">Age and Gender Split</h3>
      <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-white/10 dark:bg-zinc-800/50">
        <div className="mb-4 flex items-center gap-6">
          <div className="flex items-center gap-2"><div className="h-3 w-3 rounded-full bg-emerald-500" /> <span className="text-sm text-zinc-600 dark:text-zinc-400">Female</span> <span className="font-bold text-emerald-600">{report.audience.gender.female}%</span></div>
          <div className="flex items-center gap-2"><div className="h-3 w-3 rounded-full bg-indigo-500" /> <span className="text-sm text-zinc-600 dark:text-zinc-400">Male</span> <span className="font-bold text-indigo-600">{report.audience.gender.male}%</span></div>
          <div className="flex items-center gap-2"><div className="h-3 w-3 rounded-full bg-zinc-400" /> <span className="text-sm text-zinc-600 dark:text-zinc-400">Unlisted</span> <span className="font-bold text-zinc-500">{report.audience.gender.unlisted}%</span></div>
        </div>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={data} barCategoryGap="20%">
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="range" tick={{ fontSize: 12 }} stroke="#9ca3af" />
            <YAxis tick={{ fontSize: 12 }} stroke="#9ca3af" />
            <Tooltip />
            <Bar dataKey="Female" fill="#22c55e" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Male" fill="#6366f1" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// Ethnicities Pie Chart
function EthnicitiesChart({ report }: { report: InfluencerReport }) {
  return (
    <div className="space-y-3">
      <h3 className="inline-block rounded bg-indigo-100 px-2 py-1 text-sm font-bold uppercase tracking-wider text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">Ethnicities</h3>
      <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-white/10 dark:bg-zinc-800/50">
        <div className="flex items-center justify-center gap-8">
          <ResponsiveContainer width={200} height={200}>
            <PieChart>
              <Pie data={report.audience.ethnicities} dataKey="percentage" nameKey="name" cx="50%" cy="50%" outerRadius={80}>
                {report.audience.ethnicities.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(v: number) => `${v}%`} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2">
            {report.audience.ethnicities.map((e) => (
              <div key={e.name} className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full" style={{ backgroundColor: e.color }} />
                <span className="text-sm text-zinc-600 dark:text-zinc-400">{e.name}</span>
                <span className="font-bold text-zinc-900 dark:text-white">{e.percentage}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Location Section
function LocationSection({ report }: { report: InfluencerReport }) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Countries */}
      <div className="space-y-3">
        <h3 className="inline-block rounded bg-indigo-100 px-2 py-1 text-sm font-bold uppercase tracking-wider text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">Location (Based on Country)</h3>
        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-zinc-800/50">
          <div className="grid gap-2 sm:grid-cols-2">
            {report.audience.countries.slice(0, 10).map((c, i) => (
              <div key={c.code} className={`flex items-center gap-2 rounded-lg p-2 ${i < 5 ? "bg-emerald-50 dark:bg-emerald-500/10" : ""}`}>
                {i < 5 && <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-xs font-bold text-white">{i + 1}</span>}
                <span className="text-lg">{c.flag}</span>
                <span className="flex-1 truncate text-sm text-zinc-700 dark:text-zinc-300">{c.name}</span>
                <span className="text-sm font-medium text-zinc-900 dark:text-white">{c.percentage}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Cities */}
      <div className="space-y-3">
        <h3 className="inline-block rounded bg-indigo-100 px-2 py-1 text-sm font-bold uppercase tracking-wider text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">Location (Based on City)</h3>
        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-zinc-800/50">
          <div className="grid gap-2 sm:grid-cols-2">
            {report.audience.cities.map((c, i) => (
              <div key={c.name} className={`flex items-center gap-2 rounded-lg p-2 ${i < 5 ? "bg-emerald-50 dark:bg-emerald-500/10" : ""}`}>
                {i < 5 && <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-xs font-bold text-white">{i + 1}</span>}
                <span className="text-lg">{c.country_flag}</span>
                <span className="flex-1 truncate text-sm text-zinc-700 dark:text-zinc-300">{c.name}</span>
                <span className="text-sm font-medium text-zinc-900 dark:text-white">{c.percentage}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Languages Section
function LanguagesSection({ report }: { report: InfluencerReport }) {
  const topLangs = report.audience.languages.slice(0, 5);
  const otherLangs = report.audience.languages.slice(5);

  return (
    <div className="space-y-3">
      <h3 className="inline-block rounded bg-indigo-100 px-2 py-1 text-sm font-bold uppercase tracking-wider text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">Language</h3>
      <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-zinc-800/50">
        <div className="grid gap-4 sm:grid-cols-3">
          {/* Top 5 */}
          <div className="space-y-2 rounded-lg bg-emerald-50 p-3 dark:bg-emerald-500/10">
            {topLangs.map((l, i) => (
              <div key={l.name} className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-xs font-bold text-white">{i + 1}</span>
                <span className="flex-1 truncate text-sm text-zinc-700 dark:text-zinc-300">{l.name}</span>
                <span className="text-sm font-medium text-emerald-600">{l.percentage}%</span>
              </div>
            ))}
          </div>

          {/* Other Languages */}
          {otherLangs.length > 0 && (
            <div className="col-span-2 grid gap-2 sm:grid-cols-2">
              {otherLangs.slice(0, 10).map((l) => (
                <div key={l.name} className="flex items-center justify-between rounded-lg p-2">
                  <span className="text-sm text-zinc-600 dark:text-zinc-400">{l.name}</span>
                  <span className="text-sm font-medium text-zinc-900 dark:text-white">{l.percentage}%</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Notable Followers Section
function NotableFollowersSection({ report }: { report: InfluencerReport }) {
  return (
    <div className="space-y-3">
      <h3 className="inline-block rounded bg-indigo-100 px-2 py-1 text-sm font-bold uppercase tracking-wider text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">Notable Followers</h3>
      <div className="rounded-xl border border-zinc-200 bg-white dark:border-white/10 dark:bg-zinc-800/50">
        <table className="w-full">
          <thead>
            <tr className="border-b border-zinc-200 text-left dark:border-white/10">
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">☆ Influencer</th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">⌘ Username</th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">👤 Followers</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-white/5">
            {report.notable_followers.map((f) => (
              <tr key={f.username} className="hover:bg-zinc-50 dark:hover:bg-white/5">
                <td className="flex items-center gap-3 px-4 py-3">
                  <div className="h-8 w-8 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
                    {f.avatar_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={f.avatar_url} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs font-medium text-zinc-500">{f.username[0]?.toUpperCase()}</div>
                    )}
                  </div>
                  <span className="text-sm text-zinc-700 dark:text-zinc-300">{f.username}</span>
                </td>
                <td className="px-4 py-3">
                  <a href={`https://instagram.com/${f.username}`} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline">@{f.username}</a>
                </td>
                <td className="px-4 py-3 text-sm font-medium text-zinc-900 dark:text-white">{formatNumber(f.followers)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Utility function
function formatNumber(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(2).replace(/\.00$/, "").replace(/(\.\d)0$/, "$1") + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(2).replace(/\.00$/, "").replace(/(\.\d)0$/, "$1") + "K";
  return n.toString();
}

// Similar Influencers Section
function SimilarInfluencersSection({ influencers, loading }: { influencers: any[]; loading: boolean }) {
  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-3 rounded-full bg-gradient-to-r from-purple-100 to-purple-50 dark:from-purple-500/20 dark:to-transparent" />
        <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">Similar Influencers</h2>
        <div className="flex items-center justify-center rounded-xl border border-zinc-200 bg-white p-12 dark:border-white/10 dark:bg-zinc-800/50">
          <div className="flex items-center gap-3 text-zinc-500">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-purple-500 border-t-transparent" />
            <span className="text-lg">Finding similar influencers...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!influencers || influencers.length === 0) {
    return null;
  }

  return (
    <section className="space-y-6">
      <div className="h-3 rounded-full bg-gradient-to-r from-purple-100 to-purple-50 dark:from-purple-500/20 dark:to-transparent" />
      <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">Similar Influencers</h2>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Discover influencers with similar audience size, location, and engagement rates
      </p>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {influencers.map((inf) => (
          <Link
            key={inf.id}
            href={`/app/report/${inf.id}`}
            className="group relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 transition-all duration-200 hover:border-purple-300 hover:shadow-lg hover:-translate-y-1 dark:border-white/10 dark:bg-zinc-800/50 dark:hover:border-purple-500/50 dark:hover:shadow-purple-500/10"
          >
            {/* Hover gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/0 to-pink-500/0 opacity-0 transition-opacity group-hover:opacity-5" />

            <div className="relative">
              <div className="flex items-center gap-3">
                <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-full bg-gradient-to-br from-purple-400 to-pink-500 ring-2 ring-white dark:ring-zinc-800 group-hover:ring-purple-300 dark:group-hover:ring-purple-500/50 transition-all">
                  {inf.avatar_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={inf.avatar_url} alt={inf.username} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xl font-bold text-white">
                      {inf.username[0]?.toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate font-semibold text-zinc-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                      {inf.full_name || inf.username}
                    </p>
                    {inf.is_verified && <VerifiedIcon />}
                  </div>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">@{inf.username}</p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <div className="rounded-lg bg-gradient-to-br from-purple-50 to-pink-50 p-3 dark:from-purple-900/20 dark:to-pink-900/20 group-hover:from-purple-100 group-hover:to-pink-100 dark:group-hover:from-purple-900/30 dark:group-hover:to-pink-900/30 transition-colors">
                  <div className="text-xs font-medium text-purple-600 dark:text-purple-400">Followers</div>
                  <div className="mt-1 font-bold text-zinc-900 dark:text-white">{formatNumber(inf.followers)}</div>
                </div>
                <div className="rounded-lg bg-gradient-to-br from-emerald-50 to-teal-50 p-3 dark:from-emerald-900/20 dark:to-teal-900/20 group-hover:from-emerald-100 group-hover:to-teal-100 dark:group-hover:from-emerald-900/30 dark:group-hover:to-teal-900/30 transition-colors">
                  <div className="text-xs font-medium text-emerald-600 dark:text-emerald-400">Engagement</div>
                  <div className="mt-1 font-bold text-zinc-900 dark:text-white">{inf.engagement_rate?.toFixed(1) || 0}%</div>
                </div>
              </div>

              {inf.niches && inf.niches.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {inf.niches.slice(0, 3).map((niche: string) => (
                    <span key={niche} className="rounded-full bg-purple-100 px-2.5 py-1 text-xs font-medium text-purple-700 dark:bg-purple-500/20 dark:text-purple-300 group-hover:bg-purple-200 dark:group-hover:bg-purple-500/30 transition-colors">
                      {niche}
                    </span>
                  ))}
                </div>
              )}

              {/* Click indicator */}
              <div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-purple-600 dark:text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity">
                <span>View Profile</span>
                <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

// Utility function
function BackIcon() { return <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>; }
function InstagramIcon({ className = "h-5 w-5" }: { className?: string }) { return <svg className={className} viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073z" /></svg>; }
function VerifiedIcon() { return <svg className="h-5 w-5 text-blue-500" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" /></svg>; }
function PostsIcon() { return <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>; }
function HeartIcon() { return <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" /></svg>; }
function CommentIcon() { return <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>; }
function ReelIcon() { return <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>; }
function SponsoredIcon() { return <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>; }
function ExternalLinkIcon() { return <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>; }
function RealFollowersIcon() { return <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>; }
function InfluencersIcon() { return <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>; }
function MassFollowersIcon() { return <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>; }
function SuspiciousIcon() { return <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>; }

// Disqualification Signs Section
function DisqualificationSignsSection({ report }: { report: InfluencerReport }) {
  const signs = [
    { label: "Purchased followers", detected: report.risk_analysis?.purchased_followers },
    { label: "Bot comments", detected: report.risk_analysis?.bot_comments },
    { label: "Declining follower count", detected: report.risk_analysis?.declining_followers },
  ];

  const hasAnySign = signs.some(s => s.detected);

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-500">Credibility Analysis</h2>
        {!hasAnySign && <span className="text-sm font-medium text-emerald-600">✓ No red flags detected</span>}
        {hasAnySign && <span className="text-sm font-medium text-amber-600">⚠ Potential risks detected</span>}
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-white/10 dark:bg-zinc-800/50">
        <div className="flex flex-col gap-6">
          <div className="inline-flex self-start rounded-full bg-zinc-900 px-5 py-2 text-sm font-bold text-white shadow-[0_0_20px_rgba(0,0,0,0.3)] dark:bg-black dark:shadow-[0_0_20px_rgba(255,255,255,0.15)]">
            Signs for disqualification
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {signs.map((sign, i) => (
              <div
                key={sign.label}
                className={`
                    group relative flex items-center gap-4 overflow-hidden rounded-xl p-4 transition-all duration-300
                    ${sign.detected
                    ? "bg-gradient-to-br from-red-50 to-red-100/50 ring-1 ring-red-200 dark:from-red-950/40 dark:to-red-900/20 dark:ring-red-500/30"
                    : "bg-zinc-50/50 opacity-50 dark:bg-zinc-800/20"
                  }
                  `}
              >
                <div className={`
                    flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg text-lg font-bold shadow-sm transition-all
                    ${sign.detected
                    ? "bg-white text-red-600 shadow-red-200 dark:bg-red-900/50 dark:text-red-200 dark:shadow-none"
                    : "bg-zinc-200 text-zinc-500 dark:bg-zinc-700 dark:text-zinc-500"}
                  `}>
                  {i + 1}
                </div>

                <span className={`text-sm font-bold leading-tight ${sign.detected
                  ? "text-red-900 drop-shadow-sm dark:text-red-100"
                  : "text-zinc-500 dark:text-zinc-500"
                  }`}>
                  {sign.label}
                </span>

                {sign.detected && (
                  <div className="absolute inset-x-0 bottom-0 h-[2px] w-full bg-gradient-to-r from-transparent via-red-500 to-transparent opacity-50 shadow-[0_0_10px_#ef4444]" />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// Save to List Modal
function SaveToListModal({ lists, loading, onClose, onSave }: { lists: List[]; loading: boolean; onClose: () => void; onSave: (listId: string) => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="absolute inset-0" onClick={onClose} />
      <div className="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl dark:bg-zinc-800">
        <h2 className="text-xl font-bold text-zinc-900 dark:text-white">Save to List</h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">Select a list to add this influencer to.</p>

        <div className="mt-6 flex flex-col gap-2 max-h-[60vh] overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-8 text-zinc-500">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent mr-2" />
              Loading...
            </div>
          ) : lists.length > 0 ? (
            lists.map((list) => (
              <button
                key={list.id}
                onClick={() => onSave(list.id)}
                className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white p-3 text-left transition-colors hover:border-indigo-300 hover:bg-zinc-50 dark:border-white/10 dark:bg-zinc-900 dark:hover:border-indigo-500/50 dark:hover:bg-zinc-800"
              >
                <div className="h-3 w-3 rounded-full" style={{ backgroundColor: list.color }} />
                <span className="font-medium text-zinc-900 dark:text-white">{list.name}</span>
                <span className="ml-auto text-xs text-zinc-500">{list.influencer_count || 0}</span>
              </button>
            ))
          ) : (
            <div className="py-6 text-center text-zinc-500">
              <p>No lists found.</p>
              <Link href="/app/lists" className="mt-2 text-indigo-600 hover:underline text-sm block">Create a list first</Link>
            </div>
          )}
        </div>

        <button onClick={onClose} className="mt-4 w-full rounded-xl border border-zinc-200 bg-white py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-300">
          Cancel
        </button>
      </div>
    </div>
  );
}

function BookmarkIcon() { return <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" /></svg>; }
