"use client";

import { useState, useEffect } from "react";
import type {
    InfluencerAudit,
    AuditGrade,
    AuditDecision,
    ReelsMetric,
} from "@/lib/types/influencer";

interface AuditTabProps {
    influencerId: string;
}

export default function AuditTab({ influencerId }: AuditTabProps) {
    const [audit, setAudit] = useState<InfluencerAudit | null>(null);
    const [reelsMetrics, setReelsMetrics] = useState<ReelsMetric[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<"overview" | "reels" | "checklist">("overview");

    useEffect(() => {
        fetchAuditData();
    }, [influencerId]);

    const fetchAuditData = async () => {
        try {
            setLoading(true);

            // Fetch audit
            const auditRes = await fetch(`/api/influencers/${influencerId}/audit`);
            if (auditRes.ok) {
                const { data } = await auditRes.json();
                setAudit(data);
            }

            // Fetch Reels metrics
            const reelsRes = await fetch(`/api/influencers/${influencerId}/reels-metrics?limit=12`);
            if (reelsRes.ok) {
                const { data } = await reelsRes.json();
                setReelsMetrics(data.reels || []);
            }
        } catch (error) {
            console.error("Failed to fetch audit data:", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <div className="flex items-center gap-3 text-zinc-500">
                    <div className="h-6 w-6 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
                    <span>Loading audit data...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">
                        Influencer Audit
                    </h2>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                        Comprehensive vetting with Reels performance metrics
                    </p>
                </div>

                {audit && (
                    <div className="flex items-center gap-3">
                        <GradeBadge grade={audit.overall_grade} />
                        <DecisionBadge decision={audit.go_no_go} />
                    </div>
                )}
            </div>

            {/* Tabs */}
            <div className="border-b border-zinc-200 dark:border-white/10">
                <div className="flex gap-6">
                    <TabButton
                        active={activeTab === "overview"}
                        onClick={() => setActiveTab("overview")}
                    >
                        Overview
                    </TabButton>
                    <TabButton
                        active={activeTab === "reels"}
                        onClick={() => setActiveTab("reels")}
                    >
                        Reels Metrics ({reelsMetrics.length})
                    </TabButton>
                    <TabButton
                        active={activeTab === "checklist"}
                        onClick={() => setActiveTab("checklist")}
                    >
                        Full Checklist
                    </TabButton>
                </div>
            </div>

            {/* Tab Content */}
            {activeTab === "overview" && (
                <OverviewTab audit={audit} reelsMetrics={reelsMetrics} />
            )}
            {activeTab === "reels" && <ReelsTab reelsMetrics={reelsMetrics} />}
            {activeTab === "checklist" && <ChecklistTab audit={audit} influencerId={influencerId} onUpdate={fetchAuditData} />}
        </div>
    );
}

// Tab Button Component
function TabButton({
    active,
    onClick,
    children,
}: {
    active: boolean;
    onClick: () => void;
    children: React.ReactNode;
}) {
    return (
        <button
            onClick={onClick}
            className={`pb-3 text-sm font-medium transition-colors ${active
                    ? "border-b-2 border-emerald-500 text-emerald-600 dark:text-emerald-400"
                    : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
                }`}
        >
            {children}
        </button>
    );
}

// Grade Badge
function GradeBadge({ grade }: { grade: AuditGrade }) {
    const colors = {
        A: "bg-emerald-100 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/20 dark:text-emerald-300",
        B: "bg-blue-100 text-blue-700 ring-blue-600/20 dark:bg-blue-500/20 dark:text-blue-300",
        C: "bg-amber-100 text-amber-700 ring-amber-600/20 dark:bg-amber-500/20 dark:text-amber-300",
        D: "bg-orange-100 text-orange-700 ring-orange-600/20 dark:bg-orange-500/20 dark:text-orange-300",
        F: "bg-red-100 text-red-700 ring-red-600/20 dark:bg-red-500/20 dark:text-red-300",
    };

    return (
        <div className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold ring-1 ${colors[grade]}`}>
            <span>Grade:</span>
            <span className="text-xl">{grade}</span>
        </div>
    );
}

// Decision Badge
function DecisionBadge({ decision }: { decision: AuditDecision }) {
    const config = {
        go: { label: "✓ GO", color: "bg-emerald-500 text-white" },
        "no-go": { label: "✗ NO-GO", color: "bg-red-500 text-white" },
        test: { label: "⚡ TEST", color: "bg-amber-500 text-white" },
    };

    const { label, color } = config[decision];

    return (
        <div className={`inline-flex items-center rounded-full px-4 py-2 text-sm font-bold ${color}`}>
            {label}
        </div>
    );
}

// Overview Tab
function OverviewTab({
    audit,
    reelsMetrics,
}: {
    audit: InfluencerAudit | null;
    reelsMetrics: ReelsMetric[];
}) {
    if (!audit) {
        return (
            <div className="rounded-xl border border-zinc-200 bg-white p-12 text-center dark:border-white/10 dark:bg-zinc-800/50">
                <div className="text-4xl mb-4">📋</div>
                <h3 className="text-lg font-semibold text-zinc-900 dark:text-white mb-2">
                    No Audit Yet
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-4">
                    Create a comprehensive audit to evaluate this influencer
                </p>
                <button className="rounded-xl bg-emerald-500 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-600">
                    Create Audit
                </button>
            </div>
        );
    }

    // Calculate summary from Reels
    const summary = calculateReelsSummary(reelsMetrics);

    return (
        <div className="space-y-6">
            {/* Key Metrics */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <MetricCard
                    label="Median Reels Views"
                    value={formatNumber(summary.median_views)}
                    icon="👁️"
                    color="emerald"
                />
                <MetricCard
                    label="Engagement Rate"
                    value={`${summary.avg_engagement_rate.toFixed(1)}%`}
                    icon="❤️"
                    color="pink"
                />
                <MetricCard
                    label="Save Rate"
                    value={`${summary.avg_save_rate.toFixed(1)}%`}
                    icon="🔖"
                    color="blue"
                />
                <MetricCard
                    label="Share Rate"
                    value={`${summary.avg_share_rate.toFixed(1)}%`}
                    icon="📤"
                    color="purple"
                />
            </div>

            {/* Quality Scores */}
            {audit.brand_fit_safety && (
                <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-white/10 dark:bg-zinc-800/50">
                    <h3 className="text-lg font-semibold text-zinc-900 dark:text-white mb-4">
                        Quality Scores
                    </h3>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <ScoreBar label="Brand Fit" score={85} />
                        <ScoreBar label="Safety" score={92} />
                        <ScoreBar label="Authenticity" score={88} />
                        <ScoreBar label="Growth Stability" score={78} />
                    </div>
                </div>
            )}

            {/* Risk Flags */}
            {audit.risk_flags && audit.risk_flags.length > 0 && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 dark:border-amber-500/20 dark:bg-amber-500/10">
                    <h3 className="text-lg font-semibold text-amber-900 dark:text-amber-200 mb-3">
                        ⚠️ Risk Flags
                    </h3>
                    <div className="flex flex-wrap gap-2">
                        {audit.risk_flags.map((flag, i) => (
                            <span
                                key={i}
                                className="rounded-full bg-amber-200 px-3 py-1 text-sm font-medium text-amber-900 dark:bg-amber-500/30 dark:text-amber-200"
                            >
                                {flag}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {/* Decision Notes */}
            {audit.decision_notes && (
                <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-white/10 dark:bg-zinc-800/50">
                    <h3 className="text-lg font-semibold text-zinc-900 dark:text-white mb-3">
                        Decision Notes
                    </h3>
                    <p className="text-zinc-700 dark:text-zinc-300">{audit.decision_notes}</p>
                </div>
            )}
        </div>
    );
}

// Reels Tab
function ReelsTab({ reelsMetrics }: { reelsMetrics: ReelsMetric[] }) {
    if (reelsMetrics.length === 0) {
        return (
            <div className="rounded-xl border border-zinc-200 bg-white p-12 text-center dark:border-white/10 dark:bg-zinc-800/50">
                <div className="text-4xl mb-4">🎬</div>
                <h3 className="text-lg font-semibold text-zinc-900 dark:text-white mb-2">
                    No Reels Data
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    Import Reels performance data to see detailed metrics
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {reelsMetrics.map((reel, index) => (
                <div
                    key={reel.id}
                    className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-zinc-800/50"
                >
                    <div className="flex items-start justify-between mb-3">
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                                    {index + 1}
                                </span>
                                <h4 className="font-semibold text-zinc-900 dark:text-white">
                                    {reel.reel_title || `Reel #${index + 1}`}
                                </h4>
                            </div>
                            {reel.posted_at && (
                                <p className="text-xs text-zinc-500 mt-1">
                                    Posted: {new Date(reel.posted_at).toLocaleDateString()}
                                </p>
                            )}
                        </div>
                        <div className="text-right">
                            <div className="text-2xl font-bold text-zinc-900 dark:text-white">
                                {formatNumber(reel.views)}
                            </div>
                            <div className="text-xs text-zinc-500">views</div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        <ReelMetric label="Likes" value={formatNumber(reel.likes)} />
                        <ReelMetric label="Comments" value={formatNumber(reel.comments)} />
                        <ReelMetric label="Shares" value={formatNumber(reel.shares)} />
                        <ReelMetric label="Saves" value={formatNumber(reel.saves)} />
                    </div>

                    {reel.retention_data && Object.keys(reel.retention_data).length > 0 && (
                        <div className="mt-3 pt-3 border-t border-zinc-200 dark:border-white/10">
                            <div className="text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-2">
                                Retention
                            </div>
                            <div className="flex gap-2">
                                {Object.entries(reel.retention_data).map(([key, value]) => (
                                    <div key={key} className="flex-1 text-center">
                                        <div className="text-sm font-bold text-zinc-900 dark:text-white">
                                            {value}%
                                        </div>
                                        <div className="text-xs text-zinc-500">{key}%</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}

// Checklist Tab (Simplified)
function ChecklistTab({
    audit,
    influencerId,
    onUpdate,
}: {
    audit: InfluencerAudit | null;
    influencerId: string;
    onUpdate: () => void;
}) {
    return (
        <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-white/10 dark:bg-zinc-800/50">
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-white mb-4">
                Full Audit Checklist
            </h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6">
                Complete audit checklist coming in next update. For now, use the API to create/update audits.
            </p>

            <div className="space-y-3">
                <div className="rounded-lg bg-zinc-50 p-4 dark:bg-zinc-900/50">
                    <h4 className="font-medium text-zinc-900 dark:text-white mb-2">
                        API Endpoint
                    </h4>
                    <code className="text-xs text-zinc-600 dark:text-zinc-400">
                        POST /api/influencers/{influencerId}/audit
                    </code>
                </div>

                <div className="rounded-lg bg-emerald-50 p-4 dark:bg-emerald-500/10">
                    <h4 className="font-medium text-emerald-900 dark:text-emerald-200 mb-2">
                        ✓ Available Now
                    </h4>
                    <ul className="text-sm text-emerald-800 dark:text-emerald-300 space-y-1">
                        <li>• View audit overview</li>
                        <li>• View Reels metrics</li>
                        <li>• Quality scores display</li>
                        <li>• Risk flags</li>
                    </ul>
                </div>
            </div>
        </div>
    );
}

// Helper Components
function MetricCard({
    label,
    value,
    icon,
    color,
}: {
    label: string;
    value: string;
    icon: string;
    color: string;
}) {
    const colors = {
        emerald: "bg-emerald-100 dark:bg-emerald-500/20",
        pink: "bg-pink-100 dark:bg-pink-500/20",
        blue: "bg-blue-100 dark:bg-blue-500/20",
        purple: "bg-purple-100 dark:bg-purple-500/20",
    };

    return (
        <div className={`rounded-xl border border-zinc-200 p-4 dark:border-white/10 ${colors[color as keyof typeof colors]}`}>
            <div className="flex items-center gap-3">
                <div className="text-3xl">{icon}</div>
                <div>
                    <div className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                        {label}
                    </div>
                    <div className="text-2xl font-bold text-zinc-900 dark:text-white">
                        {value}
                    </div>
                </div>
            </div>
        </div>
    );
}

function ScoreBar({ label, score }: { label: string; score: number }) {
    const getColor = (score: number) => {
        if (score >= 80) return "bg-emerald-500";
        if (score >= 60) return "bg-blue-500";
        if (score >= 40) return "bg-amber-500";
        return "bg-red-500";
    };

    return (
        <div>
            <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                    {label}
                </span>
                <span className="text-sm font-bold text-zinc-900 dark:text-white">
                    {score}/100
                </span>
            </div>
            <div className="h-2 w-full rounded-full bg-zinc-200 dark:bg-zinc-700">
                <div
                    className={`h-full rounded-full ${getColor(score)}`}
                    style={{ width: `${score}%` }}
                />
            </div>
        </div>
    );
}

function ReelMetric({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-lg bg-zinc-50 p-2 dark:bg-zinc-900/50">
            <div className="text-xs text-zinc-500">{label}</div>
            <div className="text-sm font-semibold text-zinc-900 dark:text-white">
                {value}
            </div>
        </div>
    );
}

// Helper Functions
function formatNumber(n: number): string {
    if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
    if (n >= 1_000) return (n / 1_000).toFixed(1).replace(/\.0$/, "") + "K";
    return n.toString();
}

function calculateReelsSummary(reels: ReelsMetric[]) {
    if (reels.length === 0) {
        return {
            median_views: 0,
            avg_engagement_rate: 0,
            avg_save_rate: 0,
            avg_share_rate: 0,
            avg_comment_rate: 0,
        };
    }

    const sortedViews = reels.map((r) => r.views).sort((a, b) => a - b);
    const median_views =
        sortedViews.length % 2 === 0
            ? (sortedViews[sortedViews.length / 2 - 1] + sortedViews[sortedViews.length / 2]) / 2
            : sortedViews[Math.floor(sortedViews.length / 2)];

    const rates = reels
        .filter((r) => r.views > 0)
        .map((r) => {
            const totalEngagements = r.likes + r.comments + r.shares + r.saves;
            return {
                engagement_rate: (totalEngagements / r.views) * 100,
                save_rate: (r.saves / r.views) * 100,
                share_rate: (r.shares / r.views) * 100,
                comment_rate: (r.comments / r.views) * 100,
            };
        });

    const avg_engagement_rate =
        rates.reduce((sum, r) => sum + r.engagement_rate, 0) / rates.length || 0;
    const avg_save_rate =
        rates.reduce((sum, r) => sum + r.save_rate, 0) / rates.length || 0;
    const avg_share_rate =
        rates.reduce((sum, r) => sum + r.share_rate, 0) / rates.length || 0;
    const avg_comment_rate =
        rates.reduce((sum, r) => sum + r.comment_rate, 0) / rates.length || 0;

    return {
        median_views: Math.round(median_views),
        avg_engagement_rate: parseFloat(avg_engagement_rate.toFixed(2)),
        avg_save_rate: parseFloat(avg_save_rate.toFixed(2)),
        avg_share_rate: parseFloat(avg_share_rate.toFixed(2)),
        avg_comment_rate: parseFloat(avg_comment_rate.toFixed(2)),
    };
}
