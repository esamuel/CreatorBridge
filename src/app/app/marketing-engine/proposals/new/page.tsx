'use client';

// Send Proposal Page - Outreach & Deal Flow
// Create and send partnership proposals to creators

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save, Edit, Paperclip, Send, Calendar, Link as LinkIcon, CheckCircle } from 'lucide-react';
import { useMarketingEngine } from '@/context/marketing-engine-context';
import { PartnershipProposal } from '@/lib/marketing-engine/types';

export default function SendProposalPage() {
    const router = useRouter();
    const { creator, selectedProduct, contentSequence, setProposal } = useMarketingEngine();
    const [revenueSplit, setRevenueSplit] = useState(70);
    const [sendOption, setSendOption] = useState('email');
    const [isSending, setIsSending] = useState(false);

    // Redirect if no content sequence (must follow flow)
    useEffect(() => {
        if (!selectedProduct) {
            router.push('/app/marketing-engine/products/new');
        } else if (!contentSequence) {
            router.push('/app/marketing-engine/content/generate');
        }
    }, [selectedProduct, contentSequence, router]);

    if (!selectedProduct || !contentSequence) return null;

    const handleSendProposal = async () => {
        setIsSending(true);

        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500));

        const newProposal: PartnershipProposal = {
            id: 'prop_' + Date.now(),
            creator_id: creator.id,
            product_id: selectedProduct.id,
            status: 'sent',
            sent_at: new Date().toISOString(),
            terms: {
                revenue_split_creator: revenueSplit,
                revenue_split_brand: 100 - revenueSplit,
                upfront_payment: 0,
                duration_months: 1,
                exclusivity: false
            },
            email_content: {
                subject: `Partnership Opportunity: Launch Your Own ${selectedProduct.product_name} 💪`,
                body: "See complete body below..."
            }
        };

        setProposal(newProposal);
        setIsSending(false);
        // Navigate to performance dashboard to track the sent proposal
        router.push('/app/marketing-engine');
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-8">
            {/* Header */}
            <div className="mb-8 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link
                        href="/app/marketing-engine/content/calendar"
                        className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-slate-900/80 text-white transition-colors hover:bg-slate-700/50"
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </Link>
                    <h1 className="text-2xl font-bold text-white">Send Proposal to @{creator.username}</h1>
                </div>

                <button className="flex items-center gap-2 rounded-lg border border-purple-500/50 bg-purple-500/20 px-6 py-2.5 font-semibold text-purple-300 transition-colors hover:bg-purple-500/30">
                    <Save className="h-4 w-4" />
                    Save Draft
                </button>
            </div>

            {/* Two Column Layout */}
            <div className="grid gap-8 lg:grid-cols-[60%_40%]">
                {/* Left Column - Proposal Preview */}
                <div>
                    <h2 className="mb-6 text-lg font-semibold text-white">Proposal Preview</h2>

                    {/* Email Preview Card */}
                    <div className="mb-6 overflow-hidden rounded-2xl border border-white/10 bg-slate-900/80 backdrop-blur">
                        {/* Email Window Header */}
                        <div className="flex items-center gap-2 border-b border-white/10 bg-slate-900/50 px-4 py-3">
                            <div className="h-3 w-3 rounded-full bg-red-500"></div>
                            <div className="h-3 w-3 rounded-full bg-yellow-500"></div>
                            <div className="h-3 w-3 rounded-full bg-green-500"></div>
                        </div>

                        {/* Email Content */}
                        <div className="p-8">
                            {/* Subject Line */}
                            <div className="mb-6 rounded-lg bg-slate-900/50 p-4">
                                <div className="mb-1 text-xs text-slate-400">Subject line:</div>
                                <div className="font-semibold text-white">
                                    Partnership Opportunity: Launch Your Own {selectedProduct.product_name} 💪
                                </div>
                            </div>

                            {/* Email Body */}
                            <div className="space-y-4 text-slate-300">
                                <p>Hi {creator.first_name || creator.username},</p>

                                <p>
                                    I've been following your journey and I'm impressed by your engaged community of {creator.follower_count_formatted} followers.
                                </p>

                                <p>
                                    I'd like to propose a partnership where we help you launch your own digital product - completely done-for-you.
                                </p>

                                <div className="rounded-lg bg-slate-900/50 p-4">
                                    <div className="mb-2 font-semibold text-white">THE PRODUCT:</div>
                                    <div className="space-y-1 text-sm">
                                        <div>📱 {selectedProduct.product_name}</div>
                                        <div>💰 Projected Revenue: ${selectedProduct.revenue_projection_max.toLocaleString()} in first month</div>
                                        <div>🎯 Perfect for your audience ({selectedProduct.audience_analysis.demographics})</div>
                                    </div>
                                </div>

                                <div className="rounded-lg bg-slate-900/50 p-4">
                                    <div className="mb-2 font-semibold text-white">WHAT YOU GET:</div>
                                    <div className="space-y-1 text-sm">
                                        <div className="flex items-center gap-2">
                                            <span className="text-green-400">✓</span>
                                            Complete product outline (we build it)
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-green-400">✓</span>
                                            14-day launch content (ready to post)
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-green-400">✓</span>
                                            All marketing materials
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-green-400">✓</span>
                                            Revenue share: {revenueSplit}% to you, {100 - revenueSplit}% to us
                                        </div>
                                    </div>
                                </div>

                                <div className="rounded-lg bg-slate-900/50 p-4">
                                    <div className="mb-2 font-semibold text-white">WHAT WE NEED FROM YOU:</div>
                                    <div className="space-y-1 text-sm">
                                        <div className="flex items-center gap-2">
                                            <span className="text-green-400">✓</span>
                                            Your authentic voice (we'll match it)
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-green-400">✓</span>
                                            Post the content we create
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-green-400">✓</span>
                                            Engage with your audience
                                        </div>
                                    </div>
                                </div>

                                <p>This is a zero-risk partnership. We do all the work, you keep most of the profit.</p>

                                <p>Interested? Let's chat.</p>

                                <div className="mt-6 text-sm">
                                    <div>[Your Name]</div>
                                    <div>[Brand Name]</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-4">
                        <button className="flex-1 rounded-xl border border-white/20 bg-slate-900/80 py-3 font-semibold text-white transition-colors hover:bg-slate-700/50">
                            Edit Email
                        </button>
                        <button className="flex-1 rounded-xl border border-white/20 bg-slate-900/80 py-3 font-semibold text-white transition-colors hover:bg-slate-700/50">
                            Preview as Creator Sees It
                        </button>
                    </div>
                </div>

                {/* Right Column - Deal Terms & Options */}
                <div className="space-y-6">
                    {/* Deal Terms */}
                    <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-6 backdrop-blur">
                        <div className="mb-4 flex items-center justify-between">
                            <h3 className="text-lg font-semibold text-white">Deal Terms</h3>
                            <button className="flex items-center gap-2 text-sm text-purple-400 transition-colors hover:text-purple-300">
                                <Edit className="h-4 w-4" />
                                Edit
                            </button>
                        </div>

                        {/* Revenue Split */}
                        <div className="mb-6">
                            <div className="mb-3 text-sm text-slate-300">
                                Revenue Split: {revenueSplit}% Creator / {100 - revenueSplit}% Brand
                            </div>
                            <div className="relative">
                                <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    value={revenueSplit}
                                    onChange={(e) => setRevenueSplit(Number(e.target.value))}
                                    className="h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-700"
                                    style={{
                                        background: `linear-gradient(to right, rgb(168, 85, 247) 0%, rgb(168, 85, 247) ${revenueSplit}%, rgb(51, 65, 85) ${revenueSplit}%, rgb(51, 65, 85) 100%)`
                                    }}
                                />
                                <div className="mt-2 flex justify-between text-xs">
                                    <span>👍</span>
                                    <span className="font-bold text-purple-400">{revenueSplit}%</span>
                                    <span>👍</span>
                                </div>
                            </div>
                        </div>

                        {/* Upfront Payment */}
                        <div className="mb-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <div className="font-medium text-white">Upfront Payment: $0</div>
                                    <div className="text-xs text-slate-400">(toggle for optional advance)</div>
                                </div>
                                <div className="relative inline-block h-6 w-11">
                                    <input type="checkbox" className="peer sr-only" />
                                    <div className="peer h-6 w-11 rounded-full bg-slate-700 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all peer-checked:bg-purple-600 peer-checked:after:translate-x-full"></div>
                                </div>
                            </div>
                        </div>

                        {/* Contract Length */}
                        <div className="mb-2 flex items-center justify-between text-sm">
                            <span className="text-slate-400">Contract Length:</span>
                            <span className="text-white">Single campaign</span>
                        </div>

                        {/* Exclusivity */}
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-slate-400">Exclusivity:</span>
                            <span className="text-white">None</span>
                        </div>
                    </div>

                    {/* What's Included */}
                    <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-6 backdrop-blur">
                        <h3 className="mb-4 text-lg font-semibold text-white">What's Included</h3>
                        <div className="space-y-2 text-sm">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <span className="text-green-400">✓</span>
                                    <span className="text-slate-300">Product outline</span>
                                </div>
                                <span className="text-slate-400">$2,500 value</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <span className="text-green-400">✓</span>
                                    <span className="text-slate-300">14-day content sequence</span>
                                </div>
                                <span className="text-slate-400">$3,500 value</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <span className="text-green-400">✓</span>
                                    <span className="text-slate-300">Marketing assets</span>
                                </div>
                                <span className="text-slate-400">$1,000 value</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <span className="text-green-400">✓</span>
                                    <span className="text-slate-300">Performance tracking</span>
                                </div>
                                <span className="text-slate-400">included</span>
                            </div>
                        </div>
                        <div className="mt-4 border-t border-white/10 pt-4">
                            <div className="flex items-center justify-between font-semibold">
                                <span className="text-white">Total value:</span>
                                <span className="text-purple-400">$7,000</span>
                            </div>
                        </div>
                    </div>

                    {/* Attachments */}
                    <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-6 backdrop-blur">
                        <h3 className="mb-4 text-lg font-semibold text-white">Attachments</h3>
                        <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm text-slate-300">
                                <Paperclip className="h-4 w-4 text-slate-400" />
                                Product_Outline.pdf
                            </div>
                            <div className="flex items-center gap-2 text-sm text-slate-300">
                                <Paperclip className="h-4 w-4 text-slate-400" />
                                Content_Preview.pdf
                            </div>
                            <div className="flex items-center gap-2 text-sm text-slate-300">
                                <Paperclip className="h-4 w-4 text-slate-400" />
                                Revenue_Projection.pdf
                            </div>
                        </div>
                        <button className="mt-4 text-sm text-purple-400 transition-colors hover:text-purple-300">
                            Add more files
                        </button>
                    </div>

                    {/* Send Options */}
                    <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-6 backdrop-blur">
                        <h3 className="mb-4 text-lg font-semibold text-white">Send Options</h3>
                        <div className="space-y-3">
                            {/* Send now */}
                            <label className="flex cursor-pointer items-center gap-3">
                                <input
                                    type="radio"
                                    name="sendOption"
                                    value="email"
                                    checked={sendOption === 'email'}
                                    onChange={(e) => setSendOption(e.target.value)}
                                    className="h-4 w-4 text-purple-600"
                                />
                                <div className="flex items-center gap-2">
                                    <Send className="h-4 w-4 text-slate-400" />
                                    <span className="text-slate-300">Send now via email</span>
                                </div>
                            </label>

                            {/* Schedule */}
                            <label className="flex cursor-pointer items-start gap-3">
                                <input
                                    type="radio"
                                    name="sendOption"
                                    value="schedule"
                                    checked={sendOption === 'schedule'}
                                    onChange={(e) => setSendOption(e.target.value)}
                                    className="mt-1 h-4 w-4 text-purple-600"
                                />
                                <div className="flex-1">
                                    <div className="mb-2 flex items-center gap-2">
                                        <Calendar className="h-4 w-4 text-slate-400" />
                                        <span className="text-slate-300">Schedule for later (date/time picker)</span>
                                    </div>
                                    {sendOption === 'schedule' && (
                                        <div className="flex gap-2">
                                            <input
                                                type="date"
                                                className="rounded-lg border border-white/10 bg-slate-900/50 px-3 py-1.5 text-sm text-white"
                                            />
                                            <input
                                                type="time"
                                                className="rounded-lg border border-white/10 bg-slate-900/50 px-3 py-1.5 text-sm text-white"
                                            />
                                        </div>
                                    )}
                                </div>
                            </label>

                            {/* Copy link */}
                            <label className="flex cursor-pointer items-center gap-3">
                                <input
                                    type="radio"
                                    name="sendOption"
                                    value="link"
                                    checked={sendOption === 'link'}
                                    onChange={(e) => setSendOption(e.target.value)}
                                    className="h-4 w-4 text-purple-600"
                                />
                                <div className="flex items-center gap-2">
                                    <LinkIcon className="h-4 w-4 text-slate-400" />
                                    <span className="text-slate-300">Copy link to share manually</span>
                                </div>
                            </label>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Actions */}
            <div className="mt-8 flex items-center gap-4">
                <button
                    onClick={handleSendProposal}
                    disabled={isSending}
                    className="flex-1 rounded-2xl bg-gradient-to-r from-purple-600 to-purple-500 py-4 text-lg font-semibold text-white shadow-lg shadow-purple-500/50 transition-all hover:from-purple-700 hover:to-purple-600 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                    {isSending ? (
                        <span className="flex items-center justify-center gap-2">
                            Sending...
                        </span>
                    ) : (
                        "Send Proposal"
                    )}
                </button>
                <button className="rounded-2xl border-2 border-white/20 bg-slate-900/80 px-8 py-4 text-lg font-semibold text-white transition-all hover:bg-slate-700/50">
                    Save as Template
                </button>
            </div>
        </div>
    );
}
