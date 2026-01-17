// Marketing Engine Dashboard
// Main entry point for AI-powered product creation and content generation

import Link from 'next/link';
import {
    Lightbulb,
    Sparkles,
    TrendingUp,
    Plus,
    ArrowRight,
    DollarSign,
    Users,
    FileText,
} from 'lucide-react';

export default function MarketingEnginePage() {
    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        AI Marketing Engine
                    </h1>
                    <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
                        Generate product ideas and launch content in minutes with AI-powered tools designed for creators.
                    </p>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-800">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                            <FileText className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                        </div>
                        <div>
                            <p className="text-sm text-zinc-600 dark:text-zinc-400">Total Products</p>
                            <p className="text-2xl font-bold text-zinc-900 dark:text-white">0</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-800">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                            <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div>
                            <p className="text-sm text-zinc-600 dark:text-zinc-400">Active Campaigns</p>
                            <p className="text-2xl font-bold text-zinc-900 dark:text-white">0</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-800">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                            <DollarSign className="w-6 h-6 text-green-600 dark:text-green-400" />
                        </div>
                        <div>
                            <p className="text-sm text-zinc-600 dark:text-zinc-400">Revenue</p>
                            <p className="text-2xl font-bold text-zinc-900 dark:text-white">$0</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Action Cards */}
            <div>
                <h2 className="text-xl font-semibold tracking-tight mb-6">AI Tools</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Product Creator */}
                    <Link href="/app/marketing-engine/products/new" className="group">
                        <div className="relative overflow-hidden bg-gradient-to-br from-purple-500 to-purple-700 p-8 rounded-3xl hover:shadow-2xl hover:shadow-purple-500/50 transition-all duration-300 h-full">
                            <div className="relative z-10">
                                <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                    <Lightbulb className="w-7 h-7 text-white" />
                                </div>
                                <h3 className="text-2xl font-bold text-white mb-3">Product Creator</h3>
                                <p className="text-purple-100 mb-6 leading-relaxed">
                                    AI analyzes your audience and generates tailored product ideas with pricing strategies.
                                </p>
                                <div className="inline-flex items-center gap-2 text-white font-semibold group-hover:gap-3 transition-all">
                                    Create Product
                                    <ArrowRight className="w-5 h-5" />
                                </div>
                            </div>
                            <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
                        </div>
                    </Link>

                    {/* Content Generator */}
                    <Link href="/app/marketing-engine/content/new" className="group">
                        <div className="relative overflow-hidden bg-gradient-to-br from-blue-500 to-blue-700 p-8 rounded-3xl hover:shadow-2xl hover:shadow-blue-500/50 transition-all duration-300 h-full">
                            <div className="relative z-10">
                                <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                    <Sparkles className="w-7 h-7 text-white" />
                                </div>
                                <h3 className="text-2xl font-bold text-white mb-3">Content Generator</h3>
                                <p className="text-blue-100 mb-6 leading-relaxed">
                                    Generate 14-day launch sequences with captions, hashtags, and posting schedules.
                                </p>
                                <div className="inline-flex items-center gap-2 text-white font-semibold group-hover:gap-3 transition-all">
                                    Generate Content
                                    <ArrowRight className="w-5 h-5" />
                                </div>
                            </div>
                            <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
                        </div>
                    </Link>

                    {/* Performance Hub */}
                    <Link href="/app/marketing-engine/performance" className="group">
                        <div className="relative overflow-hidden bg-gradient-to-br from-green-500 to-emerald-700 p-8 rounded-3xl hover:shadow-2xl hover:shadow-green-500/50 transition-all duration-300 h-full">
                            <div className="relative z-10">
                                <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                    <TrendingUp className="w-7 h-7 text-white" />
                                </div>
                                <h3 className="text-2xl font-bold text-white mb-3">Performance Hub</h3>
                                <p className="text-green-100 mb-6 leading-relaxed">
                                    Track campaign performance, revenue, and engagement metrics in real-time.
                                </p>
                                <div className="inline-flex items-center gap-2 text-white font-semibold group-hover:gap-3 transition-all">
                                    View Analytics
                                    <ArrowRight className="w-5 h-5" />
                                </div>
                            </div>
                            <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
                        </div>
                    </Link>
                </div>
            </div>

            {/* Recent Projects */}
            <div>
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold tracking-tight">Recent Projects</h2>
                    <Link
                        href="/app/marketing-engine/products/new"
                        className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-4 py-2 rounded-lg transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                        New Project
                    </Link>
                </div>
                <div className="bg-white dark:bg-zinc-900 rounded-2xl p-8 border border-zinc-200 dark:border-zinc-800 text-center">
                    <div className="w-16 h-16 bg-zinc-100 dark:bg-zinc-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <Lightbulb className="w-8 h-8 text-zinc-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-zinc-900 dark:text-white mb-2">No projects yet</h3>
                    <p className="text-zinc-600 dark:text-zinc-400 mb-6">
                        Create your first AI-powered product to get started
                    </p>
                    <Link
                        href="/app/marketing-engine/products/new"
                        className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold px-6 py-3 rounded-xl transition-all shadow-lg shadow-indigo-500/30"
                    >
                        <Plus className="w-5 h-5" />
                        Create Your First Product
                    </Link>
                </div>
            </div>
        </div>
    );
}
