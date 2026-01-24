'use client';

// AI Product Creator - Step 3: Generate Ideas
// Shows AI-generated product ideas for the selected creator

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Check, Circle, RefreshCw, ArrowRight, Brain, Sparkles, Loader2 } from 'lucide-react';
import { useMarketingEngine } from '@/context/marketing-engine-context';
import { CreatorProduct, ProductType } from '@/lib/marketing-engine/types';

export default function NewProductPage() {
    const router = useRouter();
    const { creator, setCreator, setSelectedProduct } = useMarketingEngine();
    const [isLoading, setIsLoading] = useState(true);
    const [loadingStep, setLoadingStep] = useState(0);
    const [generatedProducts, setGeneratedProducts] = useState<any[]>([]);
    const [error, setError] = useState<string | null>(null);

    const loadingMessages = [
        `Reading @${creator.username}'s last 50 posts...`,
        "Analyzing audience comments and sentiment...",
        `Identifying trending topics in ${creator.niche}...`,
        "Scanning competitor products in the market...",
        "Brainstorming high-conversion product ideas...",
    ];

    // Redirect if no real creator is selected, or restore from localStorage
    useEffect(() => {
        if (creator.id === 'creator_123') {
            // Try to restore from localStorage first
            const storedCreator = localStorage.getItem('marketing-engine-creator');
            if (storedCreator) {
                try {
                    const parsed = JSON.parse(storedCreator);
                    console.log('[AI Product Creator] Restored creator from localStorage:', parsed);
                    setCreator(parsed);
                    return; // Don't redirect, we have a valid creator now
                } catch (e) {
                    console.error('[AI Product Creator] Failed to parse stored creator:', e);
                }
            }

            // No stored creator, redirect to lists
            console.warn('[AI Product Creator] No real creator selected, redirecting to lists');
            router.push('/app/lists');
        }
    }, [creator.id, router, setCreator]);

    useEffect(() => {
        // Don't generate if we still have the demo creator
        if (creator.id === 'creator_123') {
            console.log('[AI Product Creator] Skipping generation - waiting for real creator');
            return;
        }

        let isMounted = true;

        const generateIdeas = async () => {
            setIsLoading(true);
            setLoadingStep(0);

            // Start loading sequence animation
            const interval = setInterval(() => {
                setLoadingStep(prev => (prev < loadingMessages.length - 1 ? prev + 1 : prev));
            }, 3000);

            try {
                console.log('[AI Product Creator] Generating ideas for creator:', creator.id, creator.username);
                const response = await fetch('/api/marketing-engine/products/generate', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        influencerId: creator.id,
                        numberOfIdeas: 3
                    })
                });

                console.log('[AI Product Creator] API response status:', response.status);

                if (!response.ok) {
                    const errData = await response.json();
                    console.error('[AI Product Creator] API error:', errData);
                    throw new Error(errData.error?.message || 'Failed to generate products');
                }

                const result = await response.json();
                console.log('[AI Product Creator] Generated products:', result.data?.products?.length);

                if (isMounted) {
                    // We wait a bit more to ensure the user sees the transitions
                    setTimeout(() => {
                        setGeneratedProducts(result.data.products);
                        setIsLoading(false);
                        clearInterval(interval);
                    }, 1000);
                }
            } catch (err) {
                console.error("Generation Error:", err);
                if (isMounted) {
                    setError(err instanceof Error ? err.message : "Something went wrong while generating ideas.");
                    setIsLoading(false);
                    clearInterval(interval);
                }
            }
        };

        generateIdeas();

        return () => {
            isMounted = false;
        };
    }, [creator.id, creator.username, creator.niche]);

    const handleSelectProduct = (product: any) => {
        setSelectedProduct(product);
        router.push(`/app/marketing-engine/products/${product.id}`);
    };

    const steps = [
        { number: 1, title: 'Select Creator', completed: true },
        { number: 2, title: 'Analyze Audience', completed: true },
        { number: 3, title: 'Generate Ideas', completed: false, active: true },
        { number: 4, title: 'Refine Product', completed: false },
        { number: 5, title: 'Review & Launch', completed: false }
    ];

    if (isLoading) {
        return (
            <div className="flex h-screen items-center justify-center bg-slate-950">
                <div className="text-center">
                    <div className="relative mb-8 flex justify-center">
                        <div className="absolute h-48 w-48 animate-ping rounded-full bg-purple-500/10"></div>
                        <div className="relative flex h-32 w-32 items-center justify-center rounded-full bg-gradient-to-br from-purple-600 to-indigo-600 shadow-xl shadow-purple-500/40">
                            <Brain className="h-16 w-16 text-white animate-pulse" />
                        </div>
                    </div>
                    <h2 className="mb-2 text-3xl font-bold text-white tracking-tight">AI Analysis in Progress</h2>
                    <div className="flex flex-col items-center gap-6">
                        <p className="text-xl text-purple-300 font-medium transition-all duration-500 min-h-[1.5em]">
                            {loadingMessages[loadingStep]}
                        </p>
                        <div className="flex gap-2">
                            {loadingMessages.map((_, i) => (
                                <div
                                    key={i}
                                    className={`h-2 w-2 rounded-full transition-all duration-500 ${i === loadingStep ? 'bg-purple-500 w-8' : 'bg-slate-800'}`}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex h-screen items-center justify-center bg-slate-950 p-6">
                <div className="max-w-md rounded-3xl border border-red-500/30 bg-red-500/10 p-8 text-center backdrop-blur shadow-2xl">
                    <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-red-500/20">
                        <span className="text-4xl text-red-500">⚠️</span>
                    </div>
                    <h2 className="mb-2 text-2xl font-bold text-white">Generation Failed</h2>
                    <p className="mb-8 text-red-200/70 leading-relaxed">{error}</p>
                    <div className="flex flex-col gap-3">
                        <button
                            onClick={() => window.location.reload()}
                            className="rounded-xl bg-white px-6 py-3 font-bold text-black transition-transform hover:scale-[1.02] active:scale-[0.98]"
                        >
                            Try Again
                        </button>
                        <Link href="/app/lists" className="text-sm text-zinc-500 hover:text-zinc-400 underline py-2 transition-colors">
                            Return to Creator Lists
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-purple-950/20">
            {/* Left Sidebar - Steps */}
            <div className="w-72 border-r border-white/5 bg-slate-950/40 p-8 backdrop-blur-xl">
                <div className="mb-12 flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-500/10 border border-purple-500/20">
                        <Brain className="h-7 w-7 text-purple-400" />
                    </div>
                    <h2 className="text-xl font-bold text-white">Product Studio</h2>
                </div>

                <div className="space-y-2">
                    {steps.map((step, index) => (
                        <div key={step.number} className="relative">
                            {index < steps.length - 1 && (
                                <div className={`absolute left-6 top-12 h-6 w-0.5 ${step.completed ? 'bg-purple-500/50' : 'bg-slate-800'}`}></div>
                            )}

                            <div className={`flex items-center gap-4 rounded-2xl p-4 transition-all ${step.active ? 'bg-purple-500/10 border border-purple-500/20 shadow-lg shadow-purple-500/5' : 'opacity-60'}`}>
                                <div className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full border-2 transition-all ${step.completed ? 'bg-purple-500 border-purple-500' :
                                    step.active ? 'bg-purple-500/20 border-purple-500' : 'bg-slate-900 border-slate-800'
                                    }`}>
                                    {step.completed ? (
                                        <Check className="h-6 w-6 text-white" />
                                    ) : (
                                        <span className={`text-sm font-bold ${step.active ? 'text-purple-400' : 'text-slate-600'}`}>
                                            {step.number}
                                        </span>
                                    )}
                                </div>
                                <div>
                                    <div className="text-[10px] font-bold uppercase tracking-widest text-purple-400/60">Step {step.number}</div>
                                    <div className={`font-bold ${step.completed || step.active ? 'text-white' : 'text-slate-500'}`}>
                                        {step.title}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 overflow-y-auto p-12">
                <div className="mx-auto max-w-7xl">
                    {/* Header */}
                    <div className="mb-16 flex items-center justify-between">
                        <div>
                            <div className="mb-3 flex items-center gap-3">
                                <span className="rounded-xl bg-purple-500/10 px-4 py-2 text-sm font-black uppercase tracking-wider text-purple-400 border border-purple-500/20">
                                    AI Generated
                                </span>
                                <span className="text-slate-500 text-lg">•</span>
                                <span className="text-slate-400 font-medium text-lg">
                                    {generatedProducts.length} Product Ideas
                                </span>
                            </div>
                            <h1 className="text-3xl font-black text-white leading-tight">
                                Product Ideas for{' '}
                                <span className="bg-gradient-to-r from-purple-400 to-indigo-400 bg-clip-text text-transparent">
                                    @{creator.username}
                                </span>
                            </h1>
                            <p className="mt-4 text-base text-slate-400 max-w-2xl leading-relaxed">
                                Our AI analyzed {creator.followers.toLocaleString()} followers and recent content to generate these personalized product recommendations.
                            </p>
                        </div>
                        <div className="flex -space-x-3">
                            <div className="h-16 w-16 rounded-full border-4 border-slate-950 bg-purple-500 p-0.5">
                                <img src={creator.avatarUrl} className="h-full w-full rounded-full object-cover" alt="" />
                            </div>
                            <div className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-slate-950 bg-slate-800">
                                <Brain className="h-7 w-7 text-purple-400" />
                            </div>
                        </div>
                    </div>

                    {/* Product Ideas Grid */}
                    <div className="mb-12 grid gap-8 md:grid-cols-3">
                        {generatedProducts.map((idea, index) => (
                            <div
                                key={idea.id || index}
                                className={`group relative flex flex-col rounded-3xl border p-8 transition-all duration-500 hover:-translate-y-2 ${index === 0
                                    ? 'border-purple-500/50 bg-gradient-to-br from-purple-900/30 to-slate-900/50 shadow-2xl shadow-purple-500/10'
                                    : 'border-white/5 bg-slate-900/40 hover:bg-slate-900/60'
                                    }`}
                            >
                                <div className="mb-6 flex justify-between items-start">
                                    <span className="rounded-xl bg-purple-500/20 px-3 py-1.5 text-xs font-black uppercase tracking-wider text-purple-300 border border-purple-500/20">
                                        {idea.product_type?.replace('_', ' ')}
                                    </span>
                                    {index === 0 && (
                                        <div className="flex items-center gap-1 text-xs font-black text-amber-400 animate-pulse">
                                            <Sparkles className="h-4 w-4" /> RECOMMENDED
                                        </div>
                                    )}
                                </div>

                                <h3 className="mb-5 text-xl font-black leading-tight text-white group-hover:text-purple-300 transition-colors">
                                    {idea.product_name}
                                </h3>

                                <div className="mb-6">
                                    <div className="mb-2 flex items-center justify-between text-xs font-bold uppercase tracking-widest text-slate-400">
                                        <span>Market Fit</span>
                                        <span className="text-purple-400 text-base">{idea.confidence_score}%</span>
                                    </div>
                                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-800 p-0.5">
                                        <div
                                            className="h-full rounded-full bg-gradient-to-r from-purple-600 to-indigo-500 transition-all duration-1000"
                                            style={{ width: `${idea.confidence_score}%` }}
                                        ></div>
                                    </div>
                                </div>

                                <div className="mb-6 rounded-2xl bg-slate-950/50 p-5 border border-white/5">
                                    <div className="text-xs text-slate-400 uppercase font-black tracking-widest mb-1">Projected Revenue</div>
                                    <div className="text-2xl font-black text-white">
                                        ${(idea.revenue_projection_min / 1000).toFixed(0)}K - ${(idea.revenue_projection_max / 1000).toFixed(0)}K
                                    </div>
                                    <div className="text-xs text-slate-500 mt-1">30-day estimate</div>
                                </div>

                                <p className="mb-8 text-sm leading-relaxed text-slate-300 font-normal">
                                    {idea.product_description}
                                </p>

                                <div className="mt-auto space-y-3 mb-8">
                                    <div className="text-xs text-slate-400 uppercase font-black tracking-widest mb-2">Solves These Pain Points</div>
                                    {idea.audience_analysis?.painPoints?.slice(0, 3).map((point: string, i: number) => (
                                        <div key={i} className="flex gap-3 text-sm font-medium text-slate-200 leading-relaxed">
                                            <div className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-emerald-500/10">
                                                <Check className="h-3 w-3 text-emerald-400" />
                                            </div>
                                            <span>{point}</span>
                                        </div>
                                    ))}
                                </div>

                                <button
                                    onClick={() => handleSelectProduct(idea)}
                                    className="w-full rounded-2xl bg-white p-4 text-base font-black text-slate-950 transition-all hover:bg-purple-500 hover:text-white hover:shadow-xl hover:shadow-purple-500/20 active:scale-95"
                                >
                                    Select This Path
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* Bottom Actions */}
                    <div className="flex items-center justify-between rounded-3xl border border-white/5 bg-slate-900/40 p-10 backdrop-blur">
                        <div>
                            <h4 className="text-xl font-bold text-white mb-1">Not quite right?</h4>
                            <p className="text-slate-500">Our AI can explore different niches or product categories.</p>
                        </div>
                        <div className="flex gap-4">
                            <button
                                onClick={() => window.location.reload()}
                                className="inline-flex items-center gap-2 rounded-2xl border-2 border-slate-700 px-8 py-4 font-bold text-white transition-all hover:bg-white hover:text-black hover:border-white"
                            >
                                <RefreshCw className="h-5 w-5" />
                                Regenerate
                            </button>
                            <button className="inline-flex items-center gap-2 rounded-2xl bg-purple-600 px-8 py-4 font-bold text-white transition-all hover:bg-purple-500 shadow-xl shadow-purple-900/20">
                                Custom Build
                                <ArrowRight className="h-5 w-5" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
