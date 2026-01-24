'use client';

// Campaign Performance Analytics
// Shows revenue, engagement, and content performance metrics

import Link from 'next/link';
import { Download, TrendingUp, ArrowUp, Lightbulb, Sparkles, RefreshCw, Check } from 'lucide-react';

export default function PerformancePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <div className="mb-2 text-sm text-slate-400">Performance Analytics</div>
          <h1 className="text-2xl font-bold text-white">
            Campaign Performance - 28-Day Home Workout Program
          </h1>
        </div>

        <div className="flex items-center gap-4">
          {/* Date Range Selector */}
          <button className="flex items-center gap-2 rounded-lg border border-white/10 bg-slate-900/80 px-4 py-2 text-white transition-colors hover:bg-slate-700/50">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            Oct 1-14, 2023
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {/* Export Button */}
          <button className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-2 font-semibold text-white transition-colors hover:bg-blue-700">
            <Download className="h-4 w-4" />
            Export Report
          </button>
        </div>
      </div>

      {/* Top Metrics Row */}
      <div className="mb-8 grid gap-6 md:grid-cols-4">
        {/* Total Revenue */}
        <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-6 backdrop-blur">
          <div className="mb-2 text-sm text-slate-400">Total Revenue</div>
          <div className="mb-2 text-4xl font-bold text-white">$54,280</div>
          <div className="flex items-center gap-2 text-sm text-emerald-400">
            <ArrowUp className="h-4 w-4" />
            +12% vs projection
          </div>
          {/* Mini sparkline */}
          <div className="mt-4 h-8">
            <svg className="h-full w-full" viewBox="0 0 100 30" preserveAspectRatio="none">
              <polyline
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="text-emerald-400"
                points="0,25 20,22 40,18 60,15 80,10 100,5"
              />
            </svg>
          </div>
        </div>

        {/* Content Performance */}
        <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-6 backdrop-blur">
          <div className="mb-2 text-sm text-slate-400">Content Performance</div>
          <div className="mb-1 flex items-center gap-3">
            <div className="text-4xl font-bold text-white">14/14</div>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-500/20">
              <Check className="h-6 w-6 text-purple-400" />
            </div>
          </div>
          <div className="text-sm text-slate-400">posts published</div>
          <div className="mt-2 text-lg font-semibold text-white">156K total reach</div>
        </div>

        {/* Engagement Rate */}
        <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-6 backdrop-blur">
          <div className="mb-2 text-sm text-slate-400">Engagement Rate</div>
          <div className="mb-2 flex items-center gap-3">
            <div className="text-4xl font-bold text-white">4.8%</div>
            {/* Circular progress */}
            <div className="relative h-12 w-12">
              <svg className="h-full w-full -rotate-90 transform">
                <circle cx="24" cy="24" r="20" stroke="currentColor" strokeWidth="4" fill="none" className="text-slate-700" />
                <circle cx="24" cy="24" r="20" stroke="currentColor" strokeWidth="4" fill="none" className="text-blue-500" strokeDasharray="125.6" strokeDashoffset="25" />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-blue-400">4.8%</div>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-emerald-400">
            <ArrowUp className="h-4 w-4" />
            +1.2% vs baseline
          </div>
        </div>

        {/* Conversion Rate */}
        <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-6 backdrop-blur">
          <div className="mb-2 text-sm text-slate-400">Conversion Rate</div>
          <div className="mb-2 text-4xl font-bold text-white">3.2%</div>
          <div className="mb-2 text-sm text-slate-300">448 sales</div>
          <div className="flex items-center gap-2 text-sm text-emerald-400">
            <ArrowUp className="h-4 w-4" />
            +0.4%
          </div>
        </div>
      </div>

      {/* Main Content - Two Columns */}
      <div className="grid gap-8 lg:grid-cols-[70%_30%]">
        {/* Left Column */}
        <div className="space-y-8">
          {/* Content Performance Timeline */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-white">Content Performance Timeline</h2>
              <button className="text-slate-400 hover:text-white">⋯</button>
            </div>

            {/* Chart */}
            <div className="relative h-64">
              <svg className="h-full w-full" viewBox="0 0 700 250" preserveAspectRatio="none">
                {/* Grid lines */}
                <line x1="0" y1="200" x2="700" y2="200" stroke="currentColor" strokeWidth="1" className="text-slate-700" />
                <line x1="0" y1="150" x2="700" y2="150" stroke="currentColor" strokeWidth="1" className="text-slate-700" />
                <line x1="0" y1="100" x2="700" y2="100" stroke="currentColor" strokeWidth="1" className="text-slate-700" />
                <line x1="0" y1="50" x2="700" y2="50" stroke="currentColor" strokeWidth="1" className="text-slate-700" />

                {/* Predicted engagement (dotted blue) */}
                <polyline
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeDasharray="5,5"
                  className="text-blue-400"
                  points="0,220 50,210 100,200 150,195 200,190 250,185 300,180 350,175 400,170 450,165 500,160 550,155 600,150 650,145 700,140"
                />

                {/* Actual engagement (solid purple) */}
                <polyline
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  className="text-purple-500"
                  points="0,220 50,215 100,205 150,200 200,190 250,180 300,170 350,165 400,155 450,145 500,130 550,140 600,100 650,20 700,15"
                />

                {/* Fill area under purple line */}
                <polygon
                  fill="url(#gradient)"
                  opacity="0.2"
                  points="0,220 50,215 100,205 150,200 200,190 250,180 300,170 350,165 400,155 450,145 500,130 550,140 600,100 650,20 700,15 700,250 0,250"
                />

                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#a855f7" />
                    <stop offset="100%" stopColor="#a855f7" stopOpacity="0" />
                  </linearGradient>
                </defs>
              </svg>

              {/* Annotations */}
              <div className="absolute left-0 top-32 rounded-lg bg-slate-800/90 px-2 py-1 text-xs text-white">
                Day 1<br />Kick-off
              </div>
              <div className="absolute left-[35%] top-24 rounded-lg bg-slate-800/90 px-2 py-1 text-xs text-white">
                Day 6<br />Workout Demo
              </div>
              <div className="absolute left-[65%] top-16 rounded-lg bg-slate-800/90 px-2 py-1 text-xs text-white">
                Day 11<br />Live Q&A
              </div>
              <div className="absolute right-0 top-0 rounded-lg bg-purple-600 px-2 py-1 text-xs font-semibold text-white">
                Day 14<br />Launch Day
              </div>
            </div>

            {/* Legend */}
            <div className="mt-4 flex items-center justify-center gap-6 text-sm">
              <div className="flex items-center gap-2">
                <div className="h-0.5 w-8 bg-purple-500"></div>
                <span className="text-slate-300">Actual engagement</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-0.5 w-8 border-b-2 border-dashed border-blue-400"></div>
                <span className="text-slate-300">Predicted engagement</span>
              </div>
            </div>
          </div>

          {/* Top Performing Content */}
          <div>
            <h2 className="mb-6 text-xl font-semibold text-white">Top Performing Content</h2>
            <div className="grid gap-6 md:grid-cols-3">
              {/* Day 6 */}
              <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-4 backdrop-blur">
                <div className="mb-2 text-xs text-slate-400">Day 6</div>
                <div className="mb-3 aspect-video overflow-hidden rounded-lg bg-gradient-to-br from-orange-400 to-pink-600">
                  <div className="flex h-full items-center justify-center text-4xl">🏋️‍♀️</div>
                </div>
                <div className="mb-2 font-semibold text-white">Workout Demo</div>
                <div className="text-sm text-slate-300">18.2K views, 890 shares</div>
              </div>

              {/* Day 11 */}
              <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-4 backdrop-blur">
                <div className="mb-2 text-xs text-slate-400">Day 11</div>
                <div className="mb-3 aspect-video overflow-hidden rounded-lg bg-gradient-to-br from-blue-400 to-purple-600">
                  <div className="flex h-full items-center justify-center text-4xl">🎙️</div>
                </div>
                <div className="mb-2 font-semibold text-white">Live Q&A</div>
                <div className="text-sm text-slate-300">15.7K views, 1.2K comments</div>
              </div>

              {/* Day 14 - Launch (highlighted) */}
              <div className="rounded-2xl border-2 border-yellow-500 bg-slate-900/80 p-4 shadow-lg shadow-yellow-500/20 backdrop-blur">
                <div className="mb-2 text-xs text-yellow-400">Day 14</div>
                <div className="mb-3 aspect-video overflow-hidden rounded-lg bg-gradient-to-br from-green-400 to-emerald-600">
                  <div className="flex h-full items-center justify-center text-4xl">🚀</div>
                </div>
                <div className="mb-2 font-semibold text-white">Launch Post</div>
                <div className="text-sm text-slate-300">24.5K views, 2.1K clicks ⭐</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* AI Insights */}
          <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-6 backdrop-blur">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/20">
                <Lightbulb className="h-5 w-5 text-purple-400" />
              </div>
              <h3 className="text-lg font-semibold text-white">AI Insights</h3>
            </div>
            <div className="space-y-3">
              <div className="flex gap-2 text-sm text-slate-300">
                <span className="text-yellow-400">💡</span>
                <span>Workout demos performed 40% better than static posts</span>
              </div>
              <div className="flex gap-2 text-sm text-slate-300">
                <span className="text-yellow-400">💡</span>
                <span>Best posting time: 6-8 PM weekdays</span>
              </div>
              <div className="flex gap-2 text-sm text-slate-300">
                <span className="text-yellow-400">💡</span>
                <span>Q&A format drove highest comment rate</span>
              </div>
              <div className="flex gap-2 text-sm text-slate-300">
                <span className="text-yellow-400">💡</span>
                <span>Early bird pricing created urgency spike</span>
              </div>
            </div>
          </div>

          {/* Optimization Suggestions */}
          <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-6 backdrop-blur">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/20">
                <Sparkles className="h-5 w-5 text-blue-400" />
              </div>
              <h3 className="text-lg font-semibold text-white">Optimization Suggestions</h3>
            </div>
            <div className="space-y-3">
              <div className="flex gap-2 text-sm text-slate-300">
                <span className="text-blue-400">✨</span>
                <span>Extend campaign with testimonials</span>
              </div>
              <div className="flex gap-2 text-sm text-slate-300">
                <span className="text-blue-400">✨</span>
                <span>Create workout demo series</span>
              </div>
              <div className="flex gap-2 text-sm text-slate-300">
                <span className="text-blue-400">✨</span>
                <span>Launch upsell: VIP coaching tier</span>
              </div>
            </div>
          </div>

          {/* Product Iteration Ideas */}
          <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-6 backdrop-blur">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/20">
                <RefreshCw className="h-5 w-5 text-teal-400" />
              </div>
              <h3 className="text-lg font-semibold text-white">Product Iteration Ideas</h3>
            </div>
            <div className="space-y-3">
              <div className="flex gap-2 text-sm text-slate-300">
                <span className="text-teal-400">🔄</span>
                <span>Add beginner modifications (high demand)</span>
              </div>
              <div className="flex gap-2 text-sm text-slate-300">
                <span className="text-teal-400">🔄</span>
                <span>Create nutrition add-on module</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="mt-8 flex items-center gap-4">
        <Link href="/app/marketing-engine/products/new" className="rounded-2xl bg-gradient-to-r from-purple-600 to-purple-500 px-8 py-4 text-lg font-semibold text-white shadow-lg shadow-purple-500/50 transition-all hover:from-purple-700 hover:to-purple-600">
          Generate Next Campaign
        </Link>
        <button className="rounded-2xl border-2 border-white/20 bg-slate-900/80 px-8 py-4 text-lg font-semibold text-white transition-all hover:bg-slate-700/50">
          Download Full Report
        </button>
      </div>
    </div>
  );
}
