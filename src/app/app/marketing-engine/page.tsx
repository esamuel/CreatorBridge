// Marketing Engine Dashboard
// Main entry point for AI-powered product creation and content generation

import Link from 'next/link';
import {
    Lightbulb,
    Sparkles,
    TrendingUp,
    Plus,
    ArrowRight,
} from 'lucide-react';

export default function MarketingEnginePage() {
    return (
        <div className="space-y-8">
            {/* Large Header Section */}
            <div className="flex flex-col gap-3">
                <h1 className="text-4xl font-bold tracking-tight">
                    AI Marketing Engine
                </h1>
                <p className="text-lg text-zinc-600 dark:text-zinc-300">
                    Generate products and content in minutes
                </p>
            </div>

            {/* Three Main Tool Cards */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {/* Product Creator */}
                <Link href="/app/marketing-engine/products/new" className="group">
                    <div className="relative h-full overflow-hidden rounded-3xl bg-gradient-to-br from-purple-500 to-purple-700 p-8 shadow-lg transition-all duration-300 hover:shadow-2xl hover:shadow-purple-500/50">
                        <div className="relative z-10">
                            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm transition-transform group-hover:scale-110">
                                <Lightbulb className="h-7 w-7 text-white" />
                            </div>
                            <h3 className="mb-3 text-2xl font-bold text-white">Product Creator</h3>
                            <p className="mb-6 leading-relaxed text-purple-100">
                                Analyze audience & generate product ideas
                            </p>
                            <div className="inline-flex items-center gap-2 font-semibold text-white transition-all group-hover:gap-3">
                                Create Product
                                <ArrowRight className="h-5 w-5" />
                            </div>
                        </div>
                        <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-white/10 blur-2xl"></div>
                    </div>
                </Link>

                {/* Content Generator */}
                <Link href="/app/marketing-engine/content/new" className="group">
                    <div className="relative h-full overflow-hidden rounded-3xl bg-gradient-to-br from-blue-500 to-blue-700 p-8 shadow-lg transition-all duration-300 hover:shadow-2xl hover:shadow-blue-500/50">
                        <div className="relative z-10">
                            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm transition-transform group-hover:scale-110">
                                <Sparkles className="h-7 w-7 text-white" />
                            </div>
                            <h3 className="mb-3 text-2xl font-bold text-white">Content Generator</h3>
                            <p className="mb-6 leading-relaxed text-blue-100">
                                14-day story sequences ready to post
                            </p>
                            <div className="inline-flex items-center gap-2 font-semibold text-white transition-all group-hover:gap-3">
                                Generate Content
                                <ArrowRight className="h-5 w-5" />
                            </div>
                        </div>
                        <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-white/10 blur-2xl"></div>
                    </div>
                </Link>

                {/* Performance Hub */}
                <Link href="/app/marketing-engine/performance" className="group">
                    <div className="relative h-full overflow-hidden rounded-3xl bg-gradient-to-br from-green-500 to-emerald-700 p-8 shadow-lg transition-all duration-300 hover:shadow-2xl hover:shadow-green-500/50">
                        <div className="relative z-10">
                            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm transition-transform group-hover:scale-110">
                                <TrendingUp className="h-7 w-7 text-white" />
                            </div>
                            <h3 className="mb-3 text-2xl font-bold text-white">Performance Hub</h3>
                            <p className="mb-6 leading-relaxed text-green-100">
                                Track & optimize campaigns
                            </p>
                            <div className="inline-flex items-center gap-2 font-semibold text-white transition-all group-hover:gap-3">
                                View Analytics
                                <ArrowRight className="h-5 w-5" />
                            </div>
                        </div>
                        <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-white/10 blur-2xl"></div>
                    </div>
                </Link>
            </div>

            {/* Recent Projects Section */}
            <div>
                <div className="mb-6 flex items-center justify-between">
                    <h2 className="text-2xl font-semibold tracking-tight">Recent Projects</h2>
                    <Link
                        href="/app/marketing-engine/products/new"
                        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-3 font-semibold text-white shadow-lg shadow-indigo-500/30 transition-all hover:from-indigo-700 hover:to-purple-700"
                    >
                        <Plus className="h-5 w-5" />
                        New Project
                    </Link>
                </div>

                {/* Projects Table */}
                <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                    <table className="w-full">
                        <thead className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-800/50">
                            <tr>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-zinc-900 dark:text-white">
                                    Creator
                                </th>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-zinc-900 dark:text-white">
                                    Product Type
                                </th>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-zinc-900 dark:text-white">
                                    Status
                                </th>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-zinc-900 dark:text-white">
                                    Content Ready
                                </th>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-zinc-900 dark:text-white">
                                    Launch Date
                                </th>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-zinc-900 dark:text-white">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {/* Sample Row 1 */}
                            <tr className="border-b border-zinc-200 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800/50">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-purple-400 to-purple-600"></div>
                                        <span className="font-medium text-zinc-900 dark:text-white">Alice Chen</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-zinc-600 dark:text-zinc-300">Digital Course</td>
                                <td className="px-6 py-4">
                                    <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-700 dark:bg-purple-900/30 dark:text-purple-300">
                                        <span className="h-1.5 w-1.5 rounded-full bg-purple-600"></span>
                                        Draft
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
                                        <svg className="h-4 w-4 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        </svg>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-zinc-600 dark:text-zinc-300">Oct 28, 2023</td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-2">
                                        <button className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:hover:bg-zinc-700">
                                            ⋯
                                        </button>
                                        <button className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:hover:bg-zinc-700">
                                            ✏️ Edit
                                        </button>
                                    </div>
                                </td>
                            </tr>

                            {/* Sample Row 2 */}
                            <tr className="border-b border-zinc-200 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800/50">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600"></div>
                                        <span className="font-medium text-zinc-900 dark:text-white">David Lee</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-zinc-600 dark:text-zinc-300">Merchandise</td>
                                <td className="px-6 py-4">
                                    <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                                        <span className="h-1.5 w-1.5 rounded-full bg-blue-600"></span>
                                        Active
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
                                        <svg className="h-4 w-4 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        </svg>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-zinc-600 dark:text-zinc-300">Nov 15, 2023</td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-2">
                                        <button className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:hover:bg-zinc-700">
                                            ⋯
                                        </button>
                                        <button className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:hover:bg-zinc-700">
                                            👁️ View
                                        </button>
                                    </div>
                                </td>
                            </tr>

                            {/* Sample Row 3 */}
                            <tr className="transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-green-400 to-green-600"></div>
                                        <span className="font-medium text-zinc-900 dark:text-white">Sam Rivera</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-zinc-600 dark:text-zinc-300">E-book</td>
                                <td className="px-6 py-4">
                                    <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700 dark:bg-green-900/30 dark:text-green-300">
                                        <span className="h-1.5 w-1.5 rounded-full bg-green-600"></span>
                                        Launched
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
                                        <svg className="h-4 w-4 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        </svg>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-zinc-600 dark:text-zinc-300">Oct 10, 2023</td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-2">
                                        <button className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:hover:bg-zinc-700">
                                            ⋯
                                        </button>
                                        <button className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:hover:bg-zinc-700">
                                            📊 Analyze
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
