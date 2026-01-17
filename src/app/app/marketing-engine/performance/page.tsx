"use client";

import Link from "next/link";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts";

const revenueData = [
  { month: "Jan", revenue: 42 },
  { month: "Feb", revenue: 55 },
  { month: "Mar", revenue: 61 },
  { month: "Apr", revenue: 74 },
  { month: "May", revenue: 82 },
  { month: "Jun", revenue: 96 },
  { month: "Jul", revenue: 110 },
];

const contentData = [
  { type: "Stories", engagement: 78 },
  { type: "Reels", engagement: 92 },
  { type: "Posts", engagement: 64 },
  { type: "Emails", engagement: 53 },
  { type: "Ads", engagement: 71 },
];

const funnelData = [
  { stage: "Impressions", value: "3.4M" },
  { stage: "Clicks", value: "128K" },
  { stage: "Leads", value: "12.6K" },
  { stage: "Purchases", value: "3.1K" },
];

export default function MarketingPerformancePage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Performance Analytics</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
            Track revenue, engagement, and funnel health across campaigns.
          </p>
        </div>
        <Link
          href="/app/marketing-engine"
          className="inline-flex h-10 items-center justify-center rounded-full border border-indigo-200/60 bg-white/70 px-4 text-sm font-semibold text-zinc-900 shadow-sm backdrop-blur hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
        >
          ← Back to Marketing Engine
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <MetricCard label="MRR" value="$110K" change="+12.4%" />
        <MetricCard label="Conversion Rate" value="2.4%" change="+0.3%" />
        <MetricCard label="ROAS" value="4.8x" change="+0.6x" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-slate-900/60">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">Revenue Growth</h2>
          <p className="text-sm text-zinc-500 dark:text-slate-300">
            Monthly recurring revenue in thousands.
          </p>
          <div className="mt-6 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Line type="monotone" dataKey="revenue" stroke="#22c55e" strokeWidth={3} dot={{ fill: "#22c55e" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-slate-900/60">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">Content Engagement</h2>
          <p className="text-sm text-zinc-500 dark:text-slate-300">
            Engagement score by content type.
          </p>
          <div className="mt-6 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={contentData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="type" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Bar dataKey="engagement" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-slate-900/60">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">Acquisition Funnel</h2>
        <p className="text-sm text-zinc-500 dark:text-slate-300">
          Key stages across paid and organic campaigns.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-4">
          {funnelData.map((stage) => (
            <div key={stage.stage} className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-center dark:border-white/10 dark:bg-slate-800/40">
              <div className="text-xs uppercase tracking-wider text-slate-400">{stage.stage}</div>
              <div className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">{stage.value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function MetricCard({ label, value, change }: { label: string; value: string; change: string }) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-zinc-200/70 bg-white/70 p-5 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/5">
      <div className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">{label}</div>
      <div className="mt-2 text-3xl font-semibold tracking-tight">{value}</div>
      <div className="mt-1 text-xs text-emerald-600 dark:text-emerald-400">{change} last 30 days</div>
    </div>
  );
}
