import Link from 'next/link';
import { Lightbulb, Sparkles, TrendingUp, ArrowRight } from 'lucide-react';

export default function HomeDashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Welcome to CreatorBridge
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
            Your workspace for creator discovery, outreach, and campaign
            execution.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="/app/search"
            className="inline-flex h-10 items-center justify-center rounded-full bg-gradient-to-r from-indigo-500 to-fuchsia-500 px-4 text-sm font-semibold text-white shadow-sm ring-1 ring-black/5 hover:from-indigo-600 hover:to-fuchsia-600"
          >
            Search creators
          </a>
          <a
            href="/app/campaigns"
            className="inline-flex h-10 items-center justify-center rounded-full border border-indigo-200/60 bg-white/70 px-4 text-sm font-semibold text-zinc-900 shadow-sm backdrop-blur hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
          >
            Create campaign
          </a>
        </div>
      </div>

      <section className="grid gap-4 md:grid-cols-4">
        {[
          { label: "Shortlisted creators", value: "0", tone: "indigo" as const },
          { label: "Active campaigns", value: "0", tone: "fuchsia" as const },
          { label: "Content pieces", value: "0", tone: "sky" as const },
          { label: "Outreach sent", value: "0", tone: "violet" as const },
        ].map((card) => (
          <div
            key={card.label}
            className="relative overflow-hidden rounded-3xl border border-zinc-200/70 bg-white/70 p-5 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/5"
          >
            <div
              className={[
                "pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full blur-2xl opacity-60",
                card.tone === "indigo"
                  ? "bg-indigo-300/60"
                  : card.tone === "fuchsia"
                    ? "bg-fuchsia-300/60"
                    : card.tone === "sky"
                      ? "bg-sky-300/60"
                      : "bg-violet-300/60",
              ].join(" ")}
            />
            <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {card.label}
            </div>
            <div className="mt-2 text-3xl font-semibold tracking-tight">
              {card.value}
            </div>
          </div>
        ))}
      </section>

      {/* AI Marketing Engine Section */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">AI Marketing Engine</h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
              Generate product ideas and launch content with AI-powered tools
            </p>
          </div>
          <Link
            href="/app/marketing-engine"
            className="text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
          >
            View all →
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {/* Product Creator */}
          <Link href="/app/marketing-engine/products/new" className="group">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-500 to-purple-700 p-6 shadow-lg transition-all duration-300 hover:shadow-2xl hover:shadow-purple-500/50">
              <div className="relative z-10">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm transition-transform group-hover:scale-110">
                  <Lightbulb className="h-6 w-6 text-white" />
                </div>
                <h3 className="mb-2 text-lg font-bold text-white">Product Creator</h3>
                <p className="mb-4 text-sm leading-relaxed text-purple-100">
                  AI analyzes your audience and generates tailored product ideas with pricing strategies.
                </p>
                <div className="inline-flex items-center gap-2 text-sm font-semibold text-white transition-all group-hover:gap-3">
                  Create Product
                  <ArrowRight className="h-4 w-4" />
                </div>
              </div>
              <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-white/10 blur-2xl"></div>
            </div>
          </Link>

          {/* Content Generator */}
          <Link href="/app/marketing-engine/content/new" className="group">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-500 to-blue-700 p-6 shadow-lg transition-all duration-300 hover:shadow-2xl hover:shadow-blue-500/50">
              <div className="relative z-10">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm transition-transform group-hover:scale-110">
                  <Sparkles className="h-6 w-6 text-white" />
                </div>
                <h3 className="mb-2 text-lg font-bold text-white">Content Generator</h3>
                <p className="mb-4 text-sm leading-relaxed text-blue-100">
                  Generate 14-day launch sequences with captions, hashtags, and posting schedules.
                </p>
                <div className="inline-flex items-center gap-2 text-sm font-semibold text-white transition-all group-hover:gap-3">
                  Generate Content
                  <ArrowRight className="h-4 w-4" />
                </div>
              </div>
              <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-white/10 blur-2xl"></div>
            </div>
          </Link>

          {/* Performance Hub */}
          <Link href="/app/marketing-engine/performance" className="group">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-green-500 to-emerald-700 p-6 shadow-lg transition-all duration-300 hover:shadow-2xl hover:shadow-green-500/50">
              <div className="relative z-10">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm transition-transform group-hover:scale-110">
                  <TrendingUp className="h-6 w-6 text-white" />
                </div>
                <h3 className="mb-2 text-lg font-bold text-white">Performance Hub</h3>
                <p className="mb-4 text-sm leading-relaxed text-green-100">
                  Track campaign performance, revenue, and engagement metrics in real-time.
                </p>
                <div className="inline-flex items-center gap-2 text-sm font-semibold text-white transition-all group-hover:gap-3">
                  View Analytics
                  <ArrowRight className="h-4 w-4" />
                </div>
              </div>
              <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-white/10 blur-2xl"></div>
            </div>
          </Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-3xl border border-zinc-200/70 bg-white/70 p-6 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/5 md:col-span-2">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-sm font-semibold">Quick start</div>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
                Watch a 2-minute walkthrough and start building your first list.
              </p>
            </div>
            <div className="rounded-full border border-indigo-200/60 bg-white/70 px-3 py-1 text-xs font-semibold text-zinc-900 shadow-sm backdrop-blur dark:border-white/10 dark:bg-black/20 dark:text-white">
              Phase 1
            </div>
          </div>

          <div className="mt-4 aspect-video w-full rounded-2xl border border-zinc-200/70 bg-gradient-to-br from-white/70 to-white/30 shadow-sm backdrop-blur dark:border-white/10 dark:bg-black/20" />

          <div className="mt-4 flex flex-wrap gap-2 text-sm">
            <a
              className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-900 hover:bg-zinc-50 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
              href="#"
            >
              Docs
            </a>
            <a
              className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-900 hover:bg-zinc-50 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
              href="#"
            >
              Support
            </a>
            <a
              className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-900 hover:bg-zinc-50 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
              href="#"
            >
              Chrome Extension
            </a>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {[
              { k: "1", t: "Search creators", d: "Keywords, hashtags, handles" },
              { k: "2", t: "Save to lists", d: "Tags + notes + status" },
              { k: "3", t: "Run outreach", d: "Pipeline stages + tasks" },
            ].map((s) => (
              <div
                key={s.k}
                className="rounded-2xl border border-zinc-200/70 bg-white/60 p-4 shadow-sm backdrop-blur dark:border-white/10 dark:bg-black/20"
              >
                <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                  Step {s.k}
                </div>
                <div className="mt-1 text-sm font-semibold">{s.t}</div>
                <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
                  {s.d}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-zinc-200/70 bg-white/70 p-6 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/5">
          <div className="text-sm font-semibold">Credits</div>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
            You're on credit packs. Spend credits on search and automation.
          </p>
          <div className="mt-4 rounded-2xl border border-indigo-200/60 bg-white/70 p-4 text-sm shadow-sm backdrop-blur dark:border-white/10 dark:bg-black/20">
            <div className="flex items-center justify-between">
              <span className="text-zinc-600 dark:text-zinc-300">Balance</span>
              <span className="text-lg font-semibold text-zinc-900 dark:text-white">
                —
              </span>
            </div>
            <div className="mt-3 h-2 w-full rounded-full bg-zinc-200 dark:bg-white/10">
              <div className="h-2 w-1/3 rounded-full bg-gradient-to-r from-indigo-500 to-fuchsia-500" />
            </div>
            <div className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
              Next: connect to Supabase credit ledger + PayPal checkout.
            </div>
          </div>

          <div className="mt-4 grid gap-2">
            {[
              { title: "Starter", price: "$19", credits: "200 credits" },
              { title: "Popular", price: "$49", credits: "600 credits" },
              { title: "Best value", price: "$99", credits: "1500 credits" },
            ].map((p) => (
              <button
                key={p.title}
                type="button"
                className="flex w-full items-center justify-between rounded-2xl border border-zinc-200/70 bg-white/60 px-4 py-3 text-left shadow-sm backdrop-blur hover:bg-white dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10"
              >
                <div>
                  <div className="text-sm font-semibold">{p.title}</div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">
                    {p.credits}
                  </div>
                </div>
                <div className="text-sm font-semibold">{p.price}</div>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

