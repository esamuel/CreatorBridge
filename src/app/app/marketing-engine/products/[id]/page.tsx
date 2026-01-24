'use client';

// Product Detail Page - Step 4: Refine Product
// Shows detailed product structure, pricing, and insights

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Check, ChevronDown, Sparkles } from 'lucide-react';
import { useMarketingEngine } from '@/context/marketing-engine-context';

export default function ProductDetailPage() {
  const router = useRouter();
  const { selectedProduct } = useMarketingEngine();

  // Redirect if no product selected (e.g. page reload)
  useEffect(() => {
    if (!selectedProduct) {
      router.push('/app/marketing-engine/products/new');
    }
  }, [selectedProduct, router]);

  if (!selectedProduct) return null;

  const {
    product_name,
    product_outline,
    audience_analysis,
    pricing_tiers,
    revenue_projection_max
  } = selectedProduct;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="mb-6 flex items-center gap-4">
          <Link
            href="/app/marketing-engine/products/new"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-slate-800/50 text-white transition-colors hover:bg-slate-700/50"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h1 className="text-3xl font-bold text-white">{product_name}</h1>
        </div>

        {/* Tabs */}
        <div className="flex gap-8 border-b border-white/10">
          <button className="border-b-2 border-purple-500 pb-3 text-purple-400">
            Overview
          </button>
          <button className="pb-3 text-slate-400 transition-colors hover:text-white">
            Modules
          </button>
          <button className="pb-3 text-slate-400 transition-colors hover:text-white">
            Pricing
          </button>
          <button className="pb-3 text-slate-400 transition-colors hover:text-white">
            Marketing
          </button>
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="grid gap-8 lg:grid-cols-[60%_40%]">
        {/* Left Column */}
        <div className="space-y-8">
          {/* Product Structure */}
          <div>
            <h2 className="mb-6 text-2xl font-bold text-white">Product Structure</h2>
            <div className="space-y-4">
              {product_outline.modules.map((module, index) => (
                <div
                  key={index}
                  className={`rounded-2xl border p-6 ${index === 0
                    ? 'border-purple-500/50 bg-slate-800/50'
                    : 'border-white/10 bg-slate-800/50'
                    }`}
                >
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-white">
                      {module.name}
                    </h3>
                    <ChevronDown className="h-5 w-5 text-slate-400" />
                  </div>
                  {/* Using a grid to show items, generic icons since we can't infer specific ones easily */}
                  <div className="grid gap-4 md:grid-cols-3">
                    {module.items.map((item, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm text-white">
                        <span className="text-purple-400">🔹</span>
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Deliverables */}
          <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-6">
            <h2 className="mb-6 text-2xl font-bold text-white">Deliverables</h2>
            <div className="space-y-4">
              {product_outline.deliverables.map((item, index) => (
                <div key={index} className="flex items-center gap-4 rounded-xl bg-slate-800/50 p-4 border border-white/5">
                  <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-purple-500">
                    <Check className="h-5 w-5 text-white" />
                  </div>
                  <span className="text-white font-medium">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Audience Insights */}
          <div className="rounded-2xl border border-white/10 bg-slate-800/50 p-6">
            <h3 className="mb-4 text-xl font-semibold text-white">Audience Insights</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="text-xl">👤</span>
                <div>
                  <div className="text-sm text-slate-400">Target:</div>
                  <div className="font-medium text-white">
                    {audience_analysis.targetDemographic.gender} {audience_analysis.targetDemographic.ageRange}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xl">💎</span>
                <div>
                  <div className="text-sm text-slate-400">Pain point:</div>
                  <div className="font-medium text-white">
                    "{audience_analysis.painPoints[0]}"
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xl">⚡</span>
                <div>
                  <div className="text-sm text-slate-400">Desire:</div>
                  <div className="font-medium text-white">
                    "{audience_analysis.desires[0]}"
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xl">💰</span>
                <div>
                  <div className="text-sm text-slate-400">Budget:</div>
                  <div className="font-medium text-white">
                    ${audience_analysis.budgetRange.min}-${audience_analysis.budgetRange.max} sweet spot
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Pricing Strategy */}
          <div className="rounded-2xl border border-white/10 bg-slate-800/50 p-6">
            <h3 className="mb-4 text-xl font-semibold text-white">Pricing Strategy</h3>
            <div className="space-y-3">
              {pricing_tiers.map((tier, index) => (
                <div key={index} className="flex items-center gap-3">
                  <span className="text-xl">{index === 0 ? '🏷️' : index === 1 ? '💵' : '👑'}</span>
                  <div>
                    <div className="text-sm text-slate-400">{tier.name}:</div>
                    <div className="font-medium text-white">${tier.price}</div>
                  </div>
                </div>
              ))}
              <div className="flex items-center gap-3 mt-4 pt-4 border-t border-white/10">
                <span className="text-xl">💰</span>
                <div>
                  <div className="text-sm text-slate-400">Projected revenue:</div>
                  <div className="text-lg font-bold text-purple-400">
                    ${(revenue_projection_max || 52000).toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Hardcoded for now as it's not in our mock hydration yet, but could be added easily */}
          <div className="rounded-2xl border border-white/10 bg-slate-800/50 p-6">
            <h3 className="mb-4 text-xl font-semibold text-white">Competition Analysis</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="text-xl">🎯</span>
                <div>
                  <div className="text-sm text-slate-400">Market gap:</div>
                  <div className="font-medium text-white">Beginner-friendly</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xl">💡</span>
                <div>
                  <div className="text-sm text-slate-400">Your advantage:</div>
                  <div className="font-medium text-white">Authentic voice</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xl">👥</span>
                <div>
                  <div className="text-sm text-slate-400">Differentiation:</div>
                  <div className="font-medium text-white">Community focus</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="mt-8 flex items-center gap-4">
        <Link href="/app/marketing-engine/content/generate" className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-purple-600 to-purple-500 px-8 py-4 text-lg font-semibold text-white transition-all hover:from-purple-700 hover:to-purple-600">
          <Sparkles className="h-5 w-5" />
          Generate Launch Content
        </Link>
        <button className="rounded-2xl border-2 border-white/20 bg-slate-800/50 px-8 py-4 text-lg font-semibold text-white transition-all hover:bg-slate-700/50">
          Edit Product
        </button>
      </div>
    </div>
  );
}
