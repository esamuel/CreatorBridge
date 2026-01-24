'use client';

// Launch Calendar - 14-day content calendar view with carousel
// Loads real data from database and displays in interactive carousel

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Loader2, Sparkles, ArrowLeft, TrendingUp } from 'lucide-react';
import ContentCarousel from '@/components/marketing-engine/content-carousel';
import type { ContentSequence, ContentItem } from '@/lib/marketing-engine/types';

export default function LaunchCalendarPage() {
    const searchParams = useSearchParams();
    const sequenceId = searchParams.get('sequenceId');

    const [sequences, setSequences] = useState<any[]>([]);
    const [selectedSequence, setSelectedSequence] = useState<any | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedDay, setSelectedDay] = useState<{ item: ContentItem; dayNumber: number } | null>(null);

    useEffect(() => {
        loadSequences();
    }, [sequenceId]);

    async function loadSequences() {
        try {
            setLoading(true);
            setError(null);

            // Build query URL
            const url = sequenceId
                ? `/api/marketing-engine/content/sequences?sequenceId=${sequenceId}`
                : '/api/marketing-engine/content/sequences';

            const response = await fetch(url);
            const result = await response.json();

            if (!result.success) {
                throw new Error(result.error?.message || 'Failed to load sequences');
            }

            if (sequenceId) {
                // Single sequence
                setSelectedSequence(result.data.sequence);
                setSequences([result.data.sequence]);
            } else {
                // Multiple sequences
                const seqs = result.data.sequences || [];
                setSequences(seqs);
                if (seqs.length > 0) {
                    setSelectedSequence(seqs[0]);
                }
            }
        } catch (err) {
            console.error('Error loading sequences:', err);
            setError(err instanceof Error ? err.message : 'Failed to load content sequences');
        } finally {
            setLoading(false);
        }
    }

    function handleDayClick(item: ContentItem, dayNumber: number) {
        setSelectedDay({ item, dayNumber });
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <Loader2 className="w-12 h-12 animate-spin text-purple-600 mx-auto mb-4" />
                    <p className="text-zinc-600 dark:text-zinc-400">Loading content sequences...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center max-w-md">
                    <div className="text-red-500 text-6xl mb-4">⚠️</div>
                    <h2 className="text-2xl font-bold mb-2">Error Loading Content</h2>
                    <p className="text-zinc-600 dark:text-zinc-400 mb-6">{error}</p>
                    <button
                        onClick={loadSequences}
                        className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    if (sequences.length === 0) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center max-w-md">
                    <Sparkles className="w-16 h-16 text-purple-600 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold mb-4">No Content Sequences Yet</h2>
                    <p className="text-zinc-600 dark:text-zinc-400 mb-6">
                        Generate your first 14-day launch sequence to get started
                    </p>
                    <Link
                        href="/app/marketing-engine/content/new"
                        className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-700 hover:to-indigo-700 transition font-semibold"
                    >
                        <Sparkles className="w-5 h-5" />
                        Generate Content
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8 p-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <Link
                        href="/app/marketing-engine"
                        className="inline-flex items-center gap-2 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 mb-4 transition"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Marketing Engine
                    </Link>
                    <h1 className="text-4xl font-bold mb-2">Content Calendar</h1>
                    <p className="text-zinc-600 dark:text-zinc-400">
                        {selectedSequence?.creator_products?.product_name || 'Launch Sequence'}
                    </p>
                </div>

                {/* Sequence Selector (if multiple) */}
                {sequences.length > 1 && (
                    <div>
                        <label className="block text-sm font-medium mb-2 text-zinc-600 dark:text-zinc-400">
                            Select Sequence
                        </label>
                        <select
                            value={selectedSequence?.id || ''}
                            onChange={(e) => {
                                const seq = sequences.find(s => s.id === e.target.value);
                                setSelectedSequence(seq || null);
                            }}
                            className="px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        >
                            {sequences.map(seq => (
                                <option key={seq.id} value={seq.id}>
                                    {seq.creator_products?.product_name} - {seq.sequence_type} ({seq.duration_days} days)
                                </option>
                            ))}
                        </select>
                    </div>
                )}
            </div>

            {/* Carousel */}
            {selectedSequence && (
                <ContentCarousel
                    sequence={selectedSequence}
                    onDayClick={handleDayClick}
                />
            )}

            {/* Performance Predictions */}
            {selectedSequence && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-800">
                        <div className="flex items-center gap-3 mb-2">
                            <TrendingUp className="w-5 h-5 text-blue-600" />
                            <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                                Predicted Reach
                            </span>
                        </div>
                        <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                            {selectedSequence.predicted_reach_min && selectedSequence.predicted_reach_max
                                ? `${(selectedSequence.predicted_reach_min / 1000).toFixed(0)}K-${(selectedSequence.predicted_reach_max / 1000).toFixed(0)}K`
                                : 'N/A'}
                        </div>
                    </div>

                    <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-800">
                        <div className="flex items-center gap-3 mb-2">
                            <TrendingUp className="w-5 h-5 text-green-600" />
                            <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                                Engagement Rate
                            </span>
                        </div>
                        <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                            {selectedSequence.predicted_engagement_rate
                                ? `${selectedSequence.predicted_engagement_rate}%`
                                : 'N/A'}
                        </div>
                    </div>

                    <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-800">
                        <div className="flex items-center gap-3 mb-2">
                            <TrendingUp className="w-5 h-5 text-purple-600" />
                            <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                                Conversion Rate
                            </span>
                        </div>
                        <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                            {selectedSequence.predicted_conversion_rate
                                ? `${selectedSequence.predicted_conversion_rate}%`
                                : 'N/A'}
                        </div>
                    </div>

                    <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-800">
                        <div className="flex items-center gap-3 mb-2">
                            <Sparkles className="w-5 h-5 text-orange-600" />
                            <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                                Status
                            </span>
                        </div>
                        <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 capitalize">
                            {selectedSequence.status || 'Draft'}
                        </div>
                    </div>
                </div>
            )}

            {/* Strategy Overview */}
            {selectedSequence?.strategy_overview && (
                <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-800">
                    <h3 className="text-xl font-semibold mb-4">Strategy Overview</h3>
                    <p className="text-zinc-600 dark:text-zinc-400 mb-4">
                        {selectedSequence.strategy_overview.overallGoal}
                    </p>
                    {selectedSequence.strategy_overview.phases && (
                        <div className="space-y-3">
                            {selectedSequence.strategy_overview.phases.map((phase: any, index: number) => (
                                <div key={index} className="border-l-4 border-purple-500 pl-4">
                                    <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                                        Days {phase.days}: {phase.focus}
                                    </div>
                                    {phase.tactics && (
                                        <ul className="mt-2 space-y-1 text-sm text-zinc-600 dark:text-zinc-400">
                                            {phase.tactics.map((tactic: string, i: number) => (
                                                <li key={i}>• {tactic}</li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Quick Actions */}
            <div className="flex gap-4">
                <Link
                    href="/app/marketing-engine/content/new"
                    className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-700 hover:to-indigo-700 transition font-semibold"
                >
                    Generate New Sequence
                </Link>
                <button
                    onClick={() => window.print()}
                    className="px-6 py-3 border border-zinc-300 dark:border-zinc-700 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition font-semibold"
                >
                    Export Calendar
                </button>
            </div>
        </div>
    );
}
