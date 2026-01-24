'use client';

// Complete Brand-to-Creator Partnership Flow
// Infographic showing the entire workflow with snake-layout connectors

import { Search, Lightbulb, Sparkles, Mail, Handshake, FileText, Rocket, TrendingUp, DollarSign, Check, Star, AlertCircle, Circle } from 'lucide-react';

export default function WorkflowPage() {
    return (
        <div className="min-h-screen bg-slate-950 p-4 lg:p-8 font-sans">
            <div className="mx-auto max-w-6xl">
                {/* Title */}
                <div className="mb-16 text-center">
                    <h1 className="bg-gradient-to-r from-blue-400 via-purple-400 to-emerald-400 bg-clip-text text-5xl font-extrabold text-transparent drop-shadow-sm">
                        Complete Brand-to-Creator Partnership Flow
                    </h1>
                </div>

                {/* ROW 1 - DISCOVERY & CREATION */}
                <div className="relative mb-24">
                    <div className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-500">Row 1 - Discovery & Creation</div>
                    <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                        {/* Card 1 */}
                        <div className="relative z-10 flex flex-col items-start rounded-3xl border-2 border-emerald-500 bg-slate-900 p-6 shadow-lg shadow-emerald-500/10">
                            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-emerald-500/20">
                                <Search className="h-8 w-8 text-emerald-400" />
                            </div>
                            <h3 className="mb-2 text-2xl font-bold text-white">Find Creator</h3>
                            <p className="mb-6 text-base text-slate-300">
                                Search by niche, engagement, and audience demographics.
                            </p>
                            <div className="mt-auto flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1">
                                <Check className="h-4 w-4 text-emerald-400" />
                                <span className="text-xs font-bold uppercase text-emerald-400">Existing Feature</span>
                            </div>

                            {/* Horizontal Arrow (Desktop) */}
                            <div className="absolute -right-6 top-1/2 z-0 hidden -translate-y-1/2 md:block">
                                <svg className="h-8 w-12 text-slate-600" fill="none" viewBox="0 0 48 32">
                                    <path stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" d="M4 16h32m0 0l-8-8m8 8l-8 8" />
                                </svg>
                            </div>
                        </div>

                        {/* Card 2 */}
                        <div className="relative z-10 flex flex-col items-start rounded-3xl border-2 border-purple-500 bg-slate-900 p-6 shadow-lg shadow-purple-500/10">
                            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-purple-500/20">
                                <Lightbulb className="h-8 w-8 text-purple-400" />
                            </div>
                            <h3 className="mb-2 text-2xl font-bold text-white">AI Product Creator</h3>
                            <p className="mb-6 text-base text-slate-300">
                                Analyze audience data & automatically generate product ideas.
                            </p>
                            <div className="mt-auto flex items-center gap-2 rounded-full bg-purple-500/10 px-3 py-1">
                                <Star className="h-4 w-4 text-purple-400" />
                                <span className="text-xs font-bold uppercase text-purple-400">AI-Powered (New)</span>
                            </div>

                            {/* Horizontal Arrow (Desktop) */}
                            <div className="absolute -right-6 top-1/2 z-0 hidden -translate-y-1/2 md:block">
                                <svg className="h-8 w-12 text-slate-600" fill="none" viewBox="0 0 48 32">
                                    <path stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" d="M4 16h32m0 0l-8-8m8 8l-8 8" />
                                </svg>
                            </div>
                        </div>

                        {/* Card 3 */}
                        <div className="relative z-10 flex flex-col items-start rounded-3xl border-2 border-purple-500 bg-slate-900 p-6 shadow-lg shadow-purple-500/10">
                            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-purple-500/20">
                                <Sparkles className="h-8 w-8 text-purple-400" />
                            </div>
                            <h3 className="mb-2 text-2xl font-bold text-white">AI Content Generator</h3>
                            <p className="mb-6 text-base text-slate-300">
                                Create full 14-day launch sequence matched to creator voice.
                            </p>
                            <div className="mt-auto flex items-center gap-2 rounded-full bg-purple-500/10 px-3 py-1">
                                <Star className="h-4 w-4 text-purple-400" />
                                <span className="text-xs font-bold uppercase text-purple-400">AI-Powered (New)</span>
                            </div>

                            {/* Curve Down Arrow (Desktop) */}
                            <div className="absolute -right-[15%] top-1/2 hidden h-48 w-full md:block">
                                <svg className="h-full w-full" fill="none" viewBox="0 0 100 100" preserveAspectRatio="none">
                                    <path d="M 10 50 C 90 50, 90 50, 90 100" stroke="url(#grad1)" strokeWidth="2" fill="none" />
                                    <defs>
                                        <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="0%">
                                            <stop offset="0%" stopColor="#a855f7" stopOpacity="0.5" />
                                            <stop offset="100%" stopColor="#f97316" stopOpacity="0.5" />
                                        </linearGradient>
                                    </defs>
                                </svg>
                                {/* Arrowhead pointing down/left into next row handled by start of next row element or pseudo logic, kept simple here to avoid complexity */}
                            </div>
                        </div>
                    </div>
                </div>

                {/* ROW 2 - OUTREACH & NEGOTIATION */}
                <div className="relative mb-24">
                    {/* Connector curve wrapper to simulate snake flow visually */}
                    <div className="absolute -top-16 right-0 hidden h-32 w-32 md:block">
                        <svg className="h-full w-full text-slate-600" fill="none" viewBox="0 0 100 100">
                            <path d="M 50 0 Q 50 50 0 50" stroke="currentColor" strokeWidth="3" fill="none" />
                            <polygon points="0,50 10,45 10,55" fill="currentColor" />
                        </svg>
                    </div>

                    <div className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-500">Row 2 - Outreach & Negotiation</div>
                    <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                        {/* Card 4 */}
                        <div className="relative z-10 flex flex-col items-start rounded-3xl border-2 border-orange-500 bg-slate-900 p-6 shadow-[0_0_30px_rgba(249,115,22,0.15)] ring-1 ring-orange-500/50">
                            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-orange-500/20">
                                <Mail className="h-8 w-8 text-orange-500" />
                            </div>
                            <h3 className="mb-2 text-2xl font-bold text-white">Send Proposal</h3>
                            <p className="mb-6 text-base text-slate-300">
                                Pitch product idea + revenue share terms to creator.
                            </p>
                            <div className="mt-auto inline-flex items-center gap-2 rounded-full bg-orange-500 px-3 py-1">
                                <AlertCircle className="h-4 w-4 text-white" />
                                <span className="text-xs font-bold uppercase text-white">NEW - Critical Step</span>
                            </div>

                            {/* Horizontal Arrow */}
                            <div className="absolute -right-6 top-1/2 z-0 hidden -translate-y-1/2 md:block">
                                <svg className="h-8 w-12 text-slate-600" fill="none" viewBox="0 0 48 32">
                                    <path stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" d="M4 16h32m0 0l-8-8m8 8l-8 8" />
                                </svg>
                            </div>
                        </div>

                        {/* Card 5 */}
                        <div className="relative z-10 flex flex-col items-start rounded-3xl border-2 border-orange-500 bg-slate-900 p-6 shadow-[0_0_30px_rgba(249,115,22,0.15)] ring-1 ring-orange-500/50">
                            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-orange-500/20">
                                <Handshake className="h-8 w-8 text-orange-500" />
                            </div>
                            <h3 className="mb-2 text-2xl font-bold text-white">Negotiate Deal</h3>
                            <p className="mb-6 text-base text-slate-300">
                                Chat interface to discuss and adjust 70/30 revenue split.
                            </p>
                            <div className="mt-auto inline-flex items-center gap-2 rounded-full bg-orange-500 px-3 py-1">
                                <AlertCircle className="h-4 w-4 text-white" />
                                <span className="text-xs font-bold uppercase text-white">NEW - Critical Step</span>
                            </div>

                            {/* Horizontal Arrow */}
                            <div className="absolute -right-6 top-1/2 z-0 hidden -translate-y-1/2 md:block">
                                <svg className="h-8 w-12 text-slate-600" fill="none" viewBox="0 0 48 32">
                                    <path stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" d="M4 16h32m0 0l-8-8m8 8l-8 8" />
                                </svg>
                            </div>
                        </div>

                        {/* Card 6 */}
                        <div className="relative z-10 flex flex-col items-start rounded-3xl border-2 border-blue-500 bg-slate-900 p-6 shadow-lg shadow-blue-500/10">
                            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-blue-500/20">
                                <FileText className="h-8 w-8 text-blue-400" />
                            </div>
                            <h3 className="mb-2 text-2xl font-bold text-white">Generate Contract</h3>
                            <p className="mb-6 text-base text-slate-300">
                                Auto-create partnership agreement based on negotiated terms.
                            </p>
                            <div className="mt-auto flex items-center gap-2 rounded-full bg-blue-500/10 px-3 py-1">
                                <Circle className="h-4 w-4 fill-blue-400 text-blue-400" />
                                <span className="text-xs font-bold uppercase text-blue-400">Supporting Feature</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ROW 3 - EXECUTION & TRACKING */}
                <div className="relative mb-24">
                    {/* Connector curve wrapper */}
                    <div className="absolute -top-16 right-0 hidden h-32 w-32 rotate-180 md:block">
                        <svg className="h-full w-full text-slate-600" fill="none" viewBox="0 0 100 100">
                            {/* Flipped logic for visual connection is tricky with hardcoded svg paths, using absolute positioning between standard grid is safer */}
                        </svg>
                        {/* Simplified visual arrow from R2 End to R3 Start */}
                        <div className="absolute right-12 top-0 h-16 w-0 border-r-2 border-dashed border-slate-700"></div>
                        <div className="absolute right-12 bottom-0 w-8 border-t-2 border-dashed border-slate-700"></div>
                    </div>

                    {/* A better connector from R2 to R3 */}
                    <div className="absolute -top-12 right-[16%] hidden h-24 w-24 md:block">
                        <svg className="h-full w-full text-slate-600" viewBox="0 0 100 100" fill="none">
                            <path d="M 50 0 L 50 100" stroke="currentColor" strokeWidth="3" strokeDasharray="6 6" />
                            <path d="M 50 100 L 40 90 M 50 100 L 60 90" stroke="currentColor" strokeWidth="3" />
                        </svg>
                    </div>


                    <div className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-500">Row 3 - Execution & Tracking</div>
                    <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                        {/* Card 7 */}
                        <div className="relative z-10 flex flex-col items-start rounded-3xl border-2 border-emerald-500 bg-slate-900 p-6 shadow-lg shadow-emerald-500/10">
                            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-emerald-500/20">
                                <Rocket className="h-8 w-8 text-emerald-400" />
                            </div>
                            <h3 className="mb-2 text-2xl font-bold text-white">Campaign Launch</h3>
                            <p className="mb-6 text-base text-slate-300">
                                Creator posts content, product goes live to audience.
                            </p>
                            <div className="mt-auto flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1">
                                <Check className="h-4 w-4 text-emerald-400" />
                                <span className="text-xs font-bold uppercase text-emerald-400">Existing Feature</span>
                            </div>

                            {/* Horizontal Arrow */}
                            <div className="absolute -right-6 top-1/2 z-0 hidden -translate-y-1/2 md:block">
                                <svg className="h-8 w-12 text-slate-600" fill="none" viewBox="0 0 48 32">
                                    <path stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" d="M4 16h32m0 0l-8-8m8 8l-8 8" />
                                </svg>
                            </div>
                        </div>

                        {/* Card 8 */}
                        <div className="relative z-10 flex flex-col items-start rounded-3xl border-2 border-emerald-500 bg-slate-900 p-6 shadow-lg shadow-emerald-500/10">
                            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-emerald-500/20">
                                <TrendingUp className="h-8 w-8 text-emerald-400" />
                            </div>
                            <h3 className="mb-2 text-2xl font-bold text-white">Performance Tracking</h3>
                            <p className="mb-6 text-base text-slate-300">
                                Monitor sales, engagement, ROI in real-time.
                            </p>
                            <div className="mt-auto flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1">
                                <Check className="h-4 w-4 text-emerald-400" />
                                <span className="text-xs font-bold uppercase text-emerald-400">Existing Feature</span>
                            </div>

                            {/* Horizontal Arrow */}
                            <div className="absolute -right-6 top-1/2 z-0 hidden -translate-y-1/2 md:block">
                                <svg className="h-8 w-12 text-slate-600" fill="none" viewBox="0 0 48 32">
                                    <path stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" d="M4 16h32m0 0l-8-8m8 8l-8 8" />
                                </svg>
                            </div>
                        </div>

                        {/* Card 9 */}
                        <div className="relative z-10 flex flex-col items-start rounded-3xl border-2 border-blue-500 bg-slate-900 p-6 shadow-lg shadow-blue-500/10">
                            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-blue-500/20">
                                <DollarSign className="h-8 w-8 text-blue-400" />
                            </div>
                            <h3 className="mb-2 text-2xl font-bold text-white">Revenue Distribution</h3>
                            <p className="mb-6 text-base text-slate-300">
                                Smart contract auto-splits revenue 70% to creator.
                            </p>
                            <div className="mt-auto flex items-center gap-2 rounded-full bg-blue-500/10 px-3 py-1">
                                <Circle className="h-4 w-4 fill-blue-400 text-blue-400" />
                                <span className="text-xs font-bold uppercase text-blue-400">Supporting Feature</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Feedback Loop Connector */}
                <div className="relative mt-12 flex justify-center pb-12">
                    <div className="absolute bottom-full left-1/2 -z-10 h-24 w-full -translate-x-1/2 rounded-b-[4rem] border-b-4 border-l-4 border-r-4 border-slate-700/50 opacity-50"></div>
                    {/* A visual long arrow from bottom returning to top is complex in pure CSS, simplifying to a distinct block as requested */}

                    <div className="flex max-w-2xl transform flex-col items-center rounded-3xl border border-purple-500/30 bg-gradient-to-r from-purple-900/40 to-blue-900/40 px-8 py-6 backdrop-blur transition-transform hover:scale-105">
                        <div className="flex items-center gap-4">
                            <div className="rounded-full bg-purple-500/20 p-3">
                                <svg className="h-8 w-8 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                </svg>
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-white">Feedback Loop</h3>
                                <p className="text-purple-200">AI learns from performance → Improves next product & content</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Legend */}
                <div className="mx-auto mt-16 max-w-4xl rounded-2xl border border-slate-800 bg-slate-900/50 p-6 backdrop-blur">
                    <div className="flex flex-wrap justify-center gap-8">
                        <div className="flex items-center gap-3">
                            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/20">
                                <Check className="h-4 w-4 text-emerald-400" />
                            </div>
                            <span className="font-medium text-slate-300">Existing Feature</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-purple-500/20">
                                <Star className="h-4 w-4 text-purple-400" />
                            </div>
                            <span className="font-medium text-slate-300">AI-Powered (New)</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="rounded-full bg-orange-500 px-2 py-0.5">
                                <AlertCircle className="h-4 w-4 text-white" />
                            </div>
                            <span className="font-bold text-orange-400">Critical Missing Link</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-500/20">
                                <Circle className="h-4 w-4 text-blue-400" />
                            </div>
                            <span className="font-medium text-slate-300">Supporting Feature</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
