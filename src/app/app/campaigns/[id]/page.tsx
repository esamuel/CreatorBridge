'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { OutreachCampaign } from '@/lib/types/outreach';

interface CampaignInfluencer {
    id: string;
    campaign_id: string;
    influencer_id: string;
    email_subject: string | null;
    email_body: string | null;
    email_status: string;
    sent_at: string | null;
    created_at: string;
    influencer: {
        id: string;
        username: string;
        full_name: string | null;
        avatar_url: string | null;
        followers: number;
        engagement_rate: number;
        avg_likes: number;
        avg_comments: number;
        platform: string;
    };
}

type TabType = 'participants' | 'content' | 'progress' | 'performance' | 'requirement' | 'links' | 'uploads' | 'activity';
type PlatformFilter = 'all' | 'instagram' | 'tiktok' | 'youtube' | 'twitter';

export default function CampaignDetailPage() {
    const params = useParams();
    const router = useRouter();
    const campaignId = params.id as string;

    const [campaign, setCampaign] = useState<OutreachCampaign | null>(null);
    const [influencers, setInfluencers] = useState<CampaignInfluencer[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<TabType>('participants');
    const [platformFilter, setPlatformFilter] = useState<PlatformFilter>('all');
    const [statusFilter, setStatusFilter] = useState<string>('all');

    useEffect(() => {
        fetchCampaignData();
    }, [campaignId]);

    const fetchCampaignData = async () => {
        try {
            setLoading(true);

            const [campaignRes, influencersRes] = await Promise.all([
                fetch(`/api/outreach/campaigns/${campaignId}`),
                fetch(`/api/outreach/campaigns/${campaignId}/influencers`)
            ]);

            const campaignData = await campaignRes.json();
            const influencersData = await influencersRes.json();

            if (campaignRes.ok && campaignData.data) {
                setCampaign(campaignData.data);
            }

            if (influencersRes.ok) {
                setInfluencers(influencersData.data || []);
            }
        } catch (err) {
            console.error('Error fetching campaign data:', err);
        } finally {
            setLoading(false);
        }
    };

    const calculateBudget = () => {
        // Example: $100 per influencer
        return influencers.length * 100;
    };

    const calculateSpend = () => {
        // Example: Count sent emails as spend
        const sent = influencers.filter(i => ['sent', 'opened', 'replied'].includes(i.email_status)).length;
        return sent * 100;
    };

    const getFilteredInfluencers = () => {
        let filtered = influencers;

        if (platformFilter !== 'all') {
            filtered = filtered.filter(i => i.influencer.platform?.toLowerCase() === platformFilter);
        }

        if (statusFilter !== 'all') {
            filtered = filtered.filter(i => i.email_status === statusFilter);
        }

        return filtered;
    };

    const getStatusBadge = (status: string) => {
        const statusMap: Record<string, { label: string; color: string }> = {
            not_contacted: { label: 'Not Contacted', color: 'bg-zinc-100 text-zinc-600' },
            draft: { label: 'Draft', color: 'bg-blue-100 text-blue-600' },
            sent: { label: 'Sent', color: 'bg-purple-100 text-purple-600' },
            opened: { label: 'Opened', color: 'bg-cyan-100 text-cyan-600' },
            replied: { label: 'Replied', color: 'bg-emerald-100 text-emerald-600' },
            published: { label: 'Published', color: 'bg-green-100 text-green-600' },
        };

        const config = statusMap[status] || { label: status, color: 'bg-zinc-100 text-zinc-600' };
        return (
            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${config.color}`}>
                {config.label}
            </span>
        );
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
            </div>
        );
    }

    if (!campaign) {
        return (
            <div className="text-center py-12">
                <div className="text-zinc-500">Campaign not found</div>
            </div>
        );
    }

    const filteredInfluencers = getFilteredInfluencers();
    const budget = calculateBudget();
    const spend = calculateSpend();

    return (
        <div className="max-w-7xl mx-auto space-y-6 pb-8">
            {/* Header */}
            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6">
                <div className="flex items-start justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <Link
                            href="/app/campaigns"
                            className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
                        >
                            <svg className="w-5 h-5 text-zinc-600 dark:text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                        </Link>
                        <div>
                            <h1 className="text-xl font-semibold text-zinc-900 dark:text-white">
                                {campaign.name}
                            </h1>
                            {campaign.description && (
                                <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
                                    {campaign.description}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2">
                        <button className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                            <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                        </button>
                        <button className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors">
                            <svg className="w-5 h-5 text-zinc-600 dark:text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                        </button>
                        <button className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors">
                            <svg className="w-5 h-5 text-zinc-600 dark:text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                            </svg>
                        </button>
                        <button className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors">
                            <svg className="w-5 h-5 text-zinc-600 dark:text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Metrics */}
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2 text-sm">
                        <span className="text-emerald-600 dark:text-emerald-400">👥</span>
                        <span className="font-medium text-zinc-900 dark:text-white">{influencers.length} Influencers</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                        <span className="text-emerald-600 dark:text-emerald-400">💰</span>
                        <span className="font-medium text-zinc-900 dark:text-white">${budget.toLocaleString()} Budget</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                        <span className="text-emerald-600 dark:text-emerald-400">💸</span>
                        <span className="font-medium text-zinc-900 dark:text-white">${spend.toLocaleString()} Spend</span>
                    </div>
                    <div className="ml-auto">
                        <button className="px-4 py-2 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-900/30 transition-colors text-sm font-medium flex items-center gap-2">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            Download Report
                        </button>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
                {[
                    { id: 'participants', label: 'Participants', icon: '👥' },
                    { id: 'content', label: 'Content', icon: '📸' },
                    { id: 'progress', label: 'Progress', icon: '📊' },
                    { id: 'performance', label: 'Performance', icon: '📈' },
                    { id: 'requirement', label: 'Requirement', icon: '📋' },
                    { id: 'links', label: 'Links', icon: '🔗' },
                    { id: 'uploads', label: 'Uploads', icon: '📁' },
                    { id: 'activity', label: 'Activity', icon: '🔔' },
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as TabType)}
                        className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${activeTab === tab.id
                                ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900'
                                : 'bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800'
                            }`}
                    >
                        <span className="mr-1.5">{tab.icon}</span>
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            {activeTab === 'participants' && (
                <div className="space-y-6">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-xl font-semibold text-zinc-900 dark:text-white">Participants</h2>
                            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
                                {influencers.length} influencers have been enlisted in this campaign
                            </p>
                        </div>
                        <Link
                            href={`/app/outreach/campaigns/${campaignId}`}
                            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg transition-colors text-sm font-medium flex items-center gap-2"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            Add influencers
                        </Link>
                    </div>

                    {/* Platform Filters */}
                    <div className="flex items-center gap-3">
                        {[
                            { id: 'all', label: 'All', icon: null },
                            { id: 'instagram', label: 'Instagram', icon: '📷' },
                            { id: 'tiktok', label: 'TikTok', icon: '🎵' },
                            { id: 'youtube', label: 'YouTube', icon: '▶️' },
                            { id: 'twitter', label: 'Twitter', icon: '🐦' },
                        ].map((platform) => (
                            <button
                                key={platform.id}
                                onClick={() => setPlatformFilter(platform.id as PlatformFilter)}
                                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${platformFilter === platform.id
                                        ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border-2 border-emerald-500'
                                        : 'bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800'
                                    }`}
                            >
                                {platform.icon && <span className="mr-1.5">{platform.icon}</span>}
                                {platform.label}
                            </button>
                        ))}
                        <div className="ml-auto">
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="px-4 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm text-zinc-600 dark:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            >
                                <option value="all">Filter by Status</option>
                                <option value="not_contacted">Not Contacted</option>
                                <option value="draft">Draft</option>
                                <option value="sent">Sent</option>
                                <option value="opened">Opened</option>
                                <option value="replied">Replied</option>
                                <option value="published">Published</option>
                            </select>
                        </div>
                    </div>

                    {/* Influencers Table */}
                    <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-200 dark:border-zinc-700">
                                    <tr>
                                        <th className="px-6 py-3 text-left">
                                            <input type="checkbox" className="rounded border-zinc-300 dark:border-zinc-600" />
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider">
                                            Influencers
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider">
                                            Status
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider">
                                            Followers
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider">
                                            <div className="flex items-center gap-1">
                                                Engagement(%)
                                                <svg className="w-4 h-4 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                            </div>
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider">
                                            Paid
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider">
                                            Notes
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider">
                                            Brief
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                                    {filteredInfluencers.map((inf) => (
                                        <tr key={inf.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors">
                                            <td className="px-6 py-4">
                                                <input type="checkbox" className="rounded border-zinc-300 dark:border-zinc-600" />
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <img
                                                        src={inf.influencer.avatar_url || '/default-avatar.png'}
                                                        alt={inf.influencer.username}
                                                        className="w-10 h-10 rounded-full object-cover"
                                                    />
                                                    <div>
                                                        <Link
                                                            href={`/app/report/${inf.influencer_id}`}
                                                            className="font-medium text-zinc-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                                                        >
                                                            {inf.influencer.username}
                                                        </Link>
                                                        {inf.influencer.full_name && (
                                                            <div className="text-xs text-zinc-500 dark:text-zinc-400">
                                                                {inf.influencer.full_name}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                {getStatusBadge(inf.email_status)}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-zinc-900 dark:text-white font-medium">
                                                {inf.influencer.followers >= 1000000
                                                    ? `${(inf.influencer.followers / 1000000).toFixed(1)}M`
                                                    : inf.influencer.followers >= 1000
                                                        ? `${(inf.influencer.followers / 1000).toFixed(1)}K`
                                                        : inf.influencer.followers}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-zinc-900 dark:text-white font-medium">
                                                {inf.influencer.engagement_rate.toFixed(1)}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-zinc-900 dark:text-white">
                                                ${(['sent', 'opened', 'replied', 'published'].includes(inf.email_status) ? '100' : '-')}
                                            </td>
                                            <td className="px-6 py-4">
                                                <button className="text-sm text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300">
                                                    Add note
                                                </button>
                                            </td>
                                            <td className="px-6 py-4">
                                                <button className="text-sm text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300">
                                                    Add brief
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {filteredInfluencers.length === 0 && (
                            <div className="text-center py-12">
                                <div className="text-zinc-500 dark:text-zinc-400">No influencers found</div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Other tabs - placeholder content */}
            {activeTab !== 'participants' && (
                <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-12 text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 dark:bg-emerald-900/20 rounded-full mb-4">
                        <span className="text-3xl">🚧</span>
                    </div>
                    <h3 className="text-lg font-medium text-zinc-900 dark:text-white mb-2">
                        {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Coming Soon
                    </h3>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                        This feature is under development
                    </p>
                </div>
            )}
        </div>
    );
}
