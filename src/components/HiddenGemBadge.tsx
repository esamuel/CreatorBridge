/**
 * Hidden Gem Analysis Badge Component
 * Shows on influencer report pages
 */

'use client';

import { useEffect, useState } from 'react';

interface HiddenGemAnalysis {
    isHiddenGem: boolean;
    metrics: {
        followers: number;
        engagementRate: number;
        growthRate: number;
        sentimentScore: number | null;
        hasCommercialLinks: boolean;
    };
    analysis: {
        sentiment: {
            score: number | null;
            lastAnalyzed: string | null;
            needsUpdate: boolean;
        };
        commercial: {
            hasCommercialLinks: boolean;
            lastAnalyzed: string | null;
            activityCount: number;
            needsUpdate: boolean;
        };
        growth: {
            lastChecked: string | null;
            needsUpdate: boolean;
        };
    };
}

export default function HiddenGemBadge({ influencerId }: { influencerId: string }) {
    const [analysis, setAnalysis] = useState<HiddenGemAnalysis | null>(null);
    const [loading, setLoading] = useState(true);
    const [analyzing, setAnalyzing] = useState(false);

    useEffect(() => {
        fetchAnalysis();
    }, [influencerId]);

    async function fetchAnalysis() {
        try {
            const res = await fetch(`/api/analysis/status/${influencerId}`);
            if (res.ok) {
                const data = await res.json();
                setAnalysis(data);
            }
        } catch (error) {
            console.error('Failed to fetch analysis:', error);
        } finally {
            setLoading(false);
        }
    }

    async function runAnalysis() {
        setAnalyzing(true);
        try {
            const res = await fetch('/api/analysis/hidden-gem', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ influencerId })
            });

            if (res.ok) {
                await fetchAnalysis();
            }
        } catch (error) {
            console.error('Failed to run analysis:', error);
        } finally {
            setAnalyzing(false);
        }
    }

    if (loading) {
        return (
            <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-zinc-800">
                <div className="flex items-center gap-2">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
                    <span className="text-sm text-zinc-600 dark:text-zinc-400">Loading analysis...</span>
                </div>
            </div>
        );
    }

    if (!analysis) return null;

    const { isHiddenGem, metrics } = analysis;

    return (
        <div className={`rounded-xl border p-4 ${isHiddenGem
                ? 'border-emerald-200 bg-gradient-to-br from-emerald-50 to-teal-50 dark:border-emerald-500/20 dark:from-emerald-500/10 dark:to-teal-500/10'
                : 'border-zinc-200 bg-white dark:border-white/10 dark:bg-zinc-800'
            }`}>
            <div className="flex items-start justify-between">
                <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                        <span className="text-2xl">💎</span>
                        <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">
                            {isHiddenGem ? 'Hidden Gem!' : 'Hidden Gem Analysis'}
                        </h3>
                    </div>

                    {isHiddenGem ? (
                        <p className="text-sm text-emerald-700 dark:text-emerald-300 mb-3">
                            This influencer meets all Hidden Gem criteria: perfect follower range, high engagement, and no existing monetization!
                        </p>
                    ) : (
                        <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-3">
                            Check if this influencer qualifies as a Hidden Gem candidate.
                        </p>
                    )}

                    <div className="grid grid-cols-2 gap-3 mb-3">
                        <div className="rounded-lg bg-white/50 p-2 dark:bg-zinc-900/50">
                            <div className="text-xs text-zinc-500 dark:text-zinc-400">Followers</div>
                            <div className={`text-sm font-semibold ${metrics.followers >= 10000 && metrics.followers <= 100000
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : 'text-zinc-900 dark:text-white'
                                }`}>
                                {metrics.followers.toLocaleString()}
                                {metrics.followers >= 10000 && metrics.followers <= 100000 && ' ✓'}
                            </div>
                        </div>

                        <div className="rounded-lg bg-white/50 p-2 dark:bg-zinc-900/50">
                            <div className="text-xs text-zinc-500 dark:text-zinc-400">Engagement</div>
                            <div className={`text-sm font-semibold ${metrics.engagementRate >= 3.0
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : 'text-zinc-900 dark:text-white'
                                }`}>
                                {metrics.engagementRate}%
                                {metrics.engagementRate >= 3.0 && ' ✓'}
                            </div>
                        </div>

                        <div className="rounded-lg bg-white/50 p-2 dark:bg-zinc-900/50">
                            <div className="text-xs text-zinc-500 dark:text-zinc-400">Commercial Links</div>
                            <div className={`text-sm font-semibold ${!metrics.hasCommercialLinks
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : 'text-zinc-900 dark:text-white'
                                }`}>
                                {metrics.hasCommercialLinks ? 'Yes' : 'None ✓'}
                            </div>
                        </div>

                        <div className="rounded-lg bg-white/50 p-2 dark:bg-zinc-900/50">
                            <div className="text-xs text-zinc-500 dark:text-zinc-400">Growth Rate</div>
                            <div className={`text-sm font-semibold ${metrics.growthRate >= 10
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : 'text-zinc-900 dark:text-white'
                                }`}>
                                {metrics.growthRate > 0 ? `${metrics.growthRate}%` : 'Pending'}
                                {metrics.growthRate >= 10 && ' ✓'}
                            </div>
                        </div>
                    </div>

                    {(analysis.analysis.commercial.needsUpdate || analysis.analysis.growth.needsUpdate) && (
                        <button
                            onClick={runAnalysis}
                            disabled={analyzing}
                            className="w-full rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:from-emerald-600 hover:to-teal-600 disabled:opacity-60"
                        >
                            {analyzing ? 'Analyzing...' : 'Run Full Analysis'}
                        </button>
                    )}
                </div>
            </div>

            {analysis.analysis.commercial.lastAnalyzed && (
                <div className="mt-3 pt-3 border-t border-zinc-200 dark:border-white/10">
                    <div className="text-xs text-zinc-500 dark:text-zinc-400">
                        Last analyzed: {new Date(analysis.analysis.commercial.lastAnalyzed).toLocaleDateString()}
                    </div>
                </div>
            )}
        </div>
    );
}
