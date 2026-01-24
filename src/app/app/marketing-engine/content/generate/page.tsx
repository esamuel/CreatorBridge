'use client';

// Content Generator - AI-powered 14-day launch sequence
// Generates marketing content and saves to database

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Loader2, Sparkles, AlertCircle, ArrowRight } from 'lucide-react';
import { useMarketingEngine } from '@/context/marketing-engine-context';
import type { SequenceType } from '@/lib/marketing-engine/types';

export default function GenerateContentPage() {
    const router = useRouter();
    const { creator, selectedProduct } = useMarketingEngine();
    const [selectedSequence, setSelectedSequence] = useState<SequenceType>('launch');
    const [isGenerating, setIsGenerating] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);
    const [error, setError] = useState<string | null>(null);

    // Redirect if no product selected
    useEffect(() => {
        if (!selectedProduct) {
            router.push('/app/marketing-engine/products/new');
        }
    }, [selectedProduct, router]);

    const sequences = [
        { id: 'launch' as SequenceType, label: '14-Day Launch' },
        { id: 'teaser' as SequenceType, label: '7-Day Teaser' },
        { id: 'evergreen' as SequenceType, label: '30-Day Evergreen' }
    ];

    const [analysisSteps, setAnalysisSteps] = useState([
        { text: 'Loading creator voice profile...', status: 'waiting' }, // waiting, loading, completed
        { text: 'Importing product details...', status: 'waiting' },
        { text: 'Analyzing audience insights...', status: 'waiting' },
        { text: 'Identifying optimal posting times...', status: 'waiting' },
        { text: 'Generating 14-day story sequence...', status: 'waiting' }
    ]);

    const updateStepStatus = (index: number, status: 'waiting' | 'loading' | 'completed') => {
        setAnalysisSteps(prev => prev.map((step, i) => i === index ? { ...step, status } : step));
    };

    const handleGenerateSequence = async () => {
        if (!selectedProduct) return;

        setIsGenerating(true);
        setError(null);
        setCurrentStep(0);

        try {
            // Step 1: Voice Profile
            updateStepStatus(0, 'loading');
            await new Promise(r => setTimeout(r, 1000));
            updateStepStatus(0, 'completed');

            // Step 2: Product Details
            updateStepStatus(1, 'loading');
            await new Promise(r => setTimeout(r, 1000));
            updateStepStatus(1, 'completed');

            // Step 3: Audience Insights
            updateStepStatus(2, 'loading');
            await new Promise(r => setTimeout(r, 1500));
            updateStepStatus(2, 'completed');

            // Step 4: Posting Times
            updateStepStatus(3, 'loading');
            await new Promise(r => setTimeout(r, 1000));
            updateStepStatus(3, 'completed');

            // Step 5: Generation (The actual API call)
            updateStepStatus(4, 'loading');

            const response = await fetch('/api/marketing-engine/content/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    productId: selectedProduct.id,
                    sequenceType: selectedSequence,
                    durationDays: selectedSequence === 'launch' ? 14 : (selectedSequence === 'teaser' ? 7 : 30)
                })
            });

            const result = await response.json();

            if (!result.success) {
                throw new Error(result.error?.message || 'Failed to generate content');
            }

            updateStepStatus(4, 'completed');

            // Short delay to show completion before redirect
            await new Promise(r => setTimeout(r, 800));

            // Redirect to calendar with the new sequence ID
            router.push(`/app/marketing-engine/content/calendar?sequenceId=${result.data.sequence.id}`);

        } catch (err) {
            console.error('Generation error:', err);
            setError(err instanceof Error ? err.message : 'An unexpected error occurred during generation');
            setIsGenerating(false);
        }
    };

    if (!selectedProduct) return null;

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-8">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="mb-12 text-center">
                    <h1 className="mb-3 text-4xl font-bold text-white bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-blue-400">
                        Launch Content Engine
                    </h1>
                    <p className="text-xl text-slate-400">
                        Crafting a strategic marketing sequence for <span className="text-white font-semibold">{selectedProduct.product_name}</span>
                    </p>
                </div>

                {!isGenerating ? (
                    <div className="grid gap-8">
                        {/* Preparation Panel */}
                        <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-10 backdrop-blur shadow-2xl">
                            <h2 className="mb-8 text-2xl font-bold text-white flex items-center gap-2">
                                <Sparkles className="w-6 h-6 text-purple-400" />
                                Sequence Configuration
                            </h2>

                            <div className="grid gap-8 md:grid-cols-2">
                                <div className="space-y-4">
                                    <label className="block text-sm font-semibold text-slate-400 uppercase tracking-wider">
                                        Select Sequence Strategy
                                    </label>
                                    <div className="space-y-3">
                                        {sequences.map((seq) => (
                                            <button
                                                key={seq.id}
                                                onClick={() => setSelectedSequence(seq.id)}
                                                className={`w-full group relative rounded-2xl p-4 text-left transition-all border-2 ${selectedSequence === seq.id
                                                    ? 'border-purple-500 bg-purple-500/10 shadow-lg shadow-purple-500/20'
                                                    : 'border-white/5 bg-white/5 hover:bg-white/10'
                                                    }`}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <span className={`font-bold ${selectedSequence === seq.id ? 'text-white' : 'text-slate-300'}`}>
                                                        {seq.label}
                                                    </span>
                                                    {selectedSequence === seq.id && (
                                                        <div className="h-2 w-2 rounded-full bg-purple-500 animate-pulse" />
                                                    )}
                                                </div>
                                                <p className="mt-1 text-xs text-slate-400">
                                                    {seq.id === 'launch' ? 'Proven 14-day funnel to maximize conversions.' :
                                                        seq.id === 'teaser' ? 'Build massive hype in just one week.' :
                                                            'Consistent sales content for the long term.'}
                                                </p>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <div className="rounded-2xl bg-white/5 p-6 border border-white/10">
                                        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Launch Preview</h3>
                                        <ul className="space-y-4">
                                            <li className="flex gap-3 text-sm text-slate-300">
                                                <div className="h-5 w-5 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                                                    <div className="h-2 w-2 rounded-full bg-blue-400" />
                                                </div>
                                                <span>14 Custom-crafted Instagram Stories</span>
                                            </li>
                                            <li className="flex gap-3 text-sm text-slate-300">
                                                <div className="h-5 w-5 rounded-full bg-purple-500/20 flex items-center justify-center flex-shrink-0">
                                                    <div className="h-2 w-2 rounded-full bg-purple-400" />
                                                </div>
                                                <span>Strategic Audience Engagement Funnel</span>
                                            </li>
                                            <li className="flex gap-3 text-sm text-slate-300">
                                                <div className="h-5 w-5 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                                                    <div className="h-2 w-2 rounded-full bg-emerald-400" />
                                                </div>
                                                <span>AI-optimized Posting Schedule</span>
                                            </li>
                                        </ul>
                                    </div>

                                    {error && (
                                        <div className="rounded-xl bg-red-500/10 border border-red-500/20 p-4 flex gap-3 text-red-400 text-sm">
                                            <AlertCircle className="w-5 h-5 flex-shrink-0" />
                                            <p>{error}</p>
                                        </div>
                                    )}

                                    <button
                                        onClick={handleGenerateSequence}
                                        className="w-full group relative inline-flex items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-purple-600 to-blue-600 px-8 py-5 text-xl font-bold text-white shadow-xl shadow-purple-500/30 transition-all hover:scale-[1.02] hover:shadow-purple-500/50 active:scale-[0.98]"
                                    >
                                        <Sparkles className="w-6 h-6" />
                                        Initialize AI Generation
                                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    /* Generation State */
                    <div className="max-w-2xl mx-auto rounded-3xl border border-white/10 bg-slate-900/80 p-12 backdrop-blur-xl shadow-2xl">
                        <div className="text-center mb-10">
                            <div className="relative inline-block mb-8">
                                <div className="absolute inset-0 animate-ping rounded-full bg-purple-500/20" />
                                <div className="relative h-24 w-24 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center">
                                    <Sparkles className="w-10 h-10 text-white animate-pulse" />
                                </div>
                            </div>
                            <h2 className="text-2xl font-bold text-white mb-2">Architecting Your Content</h2>
                            <p className="text-slate-400">Our AI is meticulously building your 14-day launch sequence.</p>
                        </div>

                        <div className="space-y-6 mb-10">
                            {analysisSteps.map((step, index) => (
                                <div key={index} className={`flex items-center gap-4 transition-all duration-500 ${step.status === 'waiting' ? 'opacity-30' : 'opacity-100'
                                    }`}>
                                    <div className="flex-shrink-0">
                                        {step.status === 'completed' ? (
                                            <div className="h-8 w-8 rounded-full bg-emerald-500 flex items-center justify-center">
                                                <Check className="h-5 w-5 text-white" />
                                            </div>
                                        ) : step.status === 'loading' ? (
                                            <div className="h-8 w-8 rounded-full bg-blue-500/20 flex items-center justify-center">
                                                <Loader2 className="h-5 w-5 text-blue-400 animate-spin" />
                                            </div>
                                        ) : (
                                            <div className="h-8 w-8 rounded-full border-2 border-slate-700" />
                                        )}
                                    </div>
                                    <span className={`text-lg font-medium ${step.status === 'completed' ? 'text-emerald-400' :
                                            step.status === 'loading' ? 'text-white' : 'text-slate-500'
                                        }`}>
                                        {step.text}
                                    </span>
                                </div>
                            ))}
                        </div>

                        {/* Progress Bar */}
                        <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-purple-600 to-blue-500 transition-all duration-1000 ease-out"
                                style={{ width: `${(analysisSteps.filter(s => s.status === 'completed').length / analysisSteps.length) * 100}%` }}
                            />
                        </div>

                        {error && (
                            <div className="mt-8 rounded-xl bg-red-500/10 border border-red-500/20 p-6">
                                <div className="flex gap-3 text-red-400 mb-4">
                                    <AlertCircle className="w-6 h-6 flex-shrink-0" />
                                    <p className="font-semibold">{error}</p>
                                </div>
                                <button
                                    onClick={() => setIsGenerating(false)}
                                    className="w-full py-3 bg-white/5 hover:bg-white/10 rounded-xl text-white font-bold transition-all"
                                >
                                    Try Again
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
