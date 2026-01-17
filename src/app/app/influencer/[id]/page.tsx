"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import type { InfluencerRelationship, InfluencerActivity, RELATIONSHIP_STAGES, ACTIVITY_TYPE_LABELS } from "@/lib/types/outreach";
import { RELATIONSHIP_STAGES as STAGES, ACTIVITY_TYPE_LABELS as ACTIVITY_LABELS } from "@/lib/types/outreach";

interface Influencer {
    id: string;
    username: string;
    full_name: string | null;
    avatar_url: string | null;
    followers: number;
    engagement_rate: number;
    platform: string;
    bio: string | null;
    contact_email: string | null;
}

export default function InfluencerDashboardPage() {
    const params = useParams();
    const router = useRouter();
    const influencerId = params.id as string;

    const [influencer, setInfluencer] = useState<Influencer | null>(null);
    const [relationship, setRelationship] = useState<InfluencerRelationship | null>(null);
    const [activities, setActivities] = useState<InfluencerActivity[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Form states
    const [editingContacts, setEditingContacts] = useState(false);
    const [contactForm, setContactForm] = useState({
        primary_email: '',
        phone: '',
        whatsapp: '',
        instagram_dm: '',
    });

    const [addingNote, setAddingNote] = useState(false);
    const [newNote, setNewNote] = useState('');

    const fetchData = useCallback(async () => {
        try {
            setLoading(true);

            // Fetch influencer basic info
            const influencerRes = await fetch(`/api/influencers/${influencerId}`);
            if (!influencerRes.ok) throw new Error("Failed to fetch influencer");
            const { data: influencerData } = await influencerRes.json();
            setInfluencer(influencerData);

            // Fetch relationship data
            const relationshipRes = await fetch(`/api/influencers/${influencerId}/relationship`);
            if (relationshipRes.ok) {
                const { data: relationshipData } = await relationshipRes.json();
                setRelationship(relationshipData);
                if (relationshipData) {
                    setContactForm({
                        primary_email: relationshipData.primary_email || '',
                        phone: relationshipData.phone || '',
                        whatsapp: relationshipData.whatsapp || '',
                        instagram_dm: relationshipData.instagram_dm || '',
                    });
                }
            }

            // Fetch activities
            const activitiesRes = await fetch(`/api/influencers/${influencerId}/activities?limit=20`);
            if (activitiesRes.ok) {
                const { data: activitiesData } = await activitiesRes.json();
                setActivities(activitiesData || []);
            }
        } catch (e) {
            setError(e instanceof Error ? e.message : "Failed to load data");
        } finally {
            setLoading(false);
        }
    }, [influencerId]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleUpdateContacts = async () => {
        try {
            const res = await fetch(`/api/influencers/${influencerId}/relationship`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(contactForm),
            });

            if (!res.ok) throw new Error("Failed to update contacts");

            const { data } = await res.json();
            setRelationship(data);
            setEditingContacts(false);

            // Log activity
            await fetch(`/api/influencers/${influencerId}/activities`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    activity_type: "note_added",
                    title: "Contact details updated",
                    description: "Updated contact information",
                }),
            });

            fetchData();
        } catch (e) {
            setError(e instanceof Error ? e.message : "Failed to update contacts");
        }
    };

    const handleUpdateStage = async (newStage: string) => {
        try {
            const res = await fetch(`/api/influencers/${influencerId}/relationship`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ stage: newStage }),
            });

            if (!res.ok) throw new Error("Failed to update stage");

            const { data } = await res.json();
            setRelationship(data);

            // Log activity
            await fetch(`/api/influencers/${influencerId}/activities`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    activity_type: "status_changed",
                    title: `Stage changed to ${STAGES.find(s => s.value === newStage)?.label}`,
                    description: `Relationship stage updated`,
                    metadata: { old_stage: relationship?.stage, new_stage: newStage },
                }),
            });

            fetchData();
        } catch (e) {
            setError(e instanceof Error ? e.message : "Failed to update stage");
        }
    };

    const handleAddNote = async () => {
        if (!newNote.trim()) return;

        try {
            // Update relationship notes
            const currentNotes = relationship?.notes || '';
            const timestamp = new Date().toLocaleString();
            const updatedNotes = currentNotes
                ? `${currentNotes}\n\n[${timestamp}]\n${newNote.trim()}`
                : `[${timestamp}]\n${newNote.trim()}`;

            const res = await fetch(`/api/influencers/${influencerId}/relationship`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ notes: updatedNotes }),
            });

            if (!res.ok) throw new Error("Failed to add note");

            // Log activity
            await fetch(`/api/influencers/${influencerId}/activities`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    activity_type: "note_added",
                    title: "Note added",
                    description: newNote.trim(),
                }),
            });

            setNewNote('');
            setAddingNote(false);
            fetchData();
        } catch (e) {
            setError(e instanceof Error ? e.message : "Failed to add note");
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <div className="flex items-center gap-3 text-zinc-500">
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
                    <span>Loading influencer...</span>
                </div>
            </div>
        );
    }

    if (!influencer) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-center">
                <h2 className="text-xl font-semibold text-zinc-900 dark:text-white">Influencer not found</h2>
                <Link href="/app/search" className="mt-4 text-indigo-600 hover:underline">← Back to search</Link>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                    <Link href="/app/search" className="mt-2 rounded-lg p-2 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-white/10">
                        <BackIcon />
                    </Link>
                    <div className="h-20 w-20 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-700">
                        {influencer.avatar_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={influencer.avatar_url} alt="" className="h-full w-full object-cover" />
                        ) : (
                            <div className="flex h-full w-full items-center justify-center text-2xl font-medium text-zinc-400">
                                {influencer.username?.[0]?.toUpperCase() || "?"}
                            </div>
                        )}
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">
                            {influencer.full_name || influencer.username}
                        </h1>
                        <p className="text-zinc-500">@{influencer.username}</p>
                        {influencer.bio && (
                            <p className="mt-2 max-w-2xl text-sm text-zinc-600 dark:text-zinc-400">{influencer.bio}</p>
                        )}
                    </div>
                </div>
                <button className="rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-300">
                    <ShareIcon className="mr-2 inline h-4 w-4" />
                    Share Dashboard
                </button>
            </div>

            {error && (
                <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">
                    {error}
                    <button onClick={() => setError(null)} className="ml-2 underline">Dismiss</button>
                </div>
            )}

            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <StatCard label="Followers" value={formatNumber(influencer.followers)} />
                <StatCard label="Engagement" value={`${influencer.engagement_rate.toFixed(2)}%`} />
                <StatCard
                    label="Stage"
                    value={
                        <select
                            value={relationship?.stage || 'prospect'}
                            onChange={(e) => handleUpdateStage(e.target.value)}
                            className="w-full rounded-lg border-0 bg-transparent p-0 text-sm font-semibold outline-none"
                        >
                            {STAGES.map((s) => (
                                <option key={s.value} value={s.value}>{s.label}</option>
                            ))}
                        </select>
                    }
                />
                <StatCard label="Activities" value={activities.length.toString()} />
            </div>

            {/* Main Content Grid */}
            <div className="grid gap-6 lg:grid-cols-3">
                {/* Left Column - Activity & Content */}
                <div className="space-y-6 lg:col-span-2">
                    {/* Activity Log */}
                    <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-white/10 dark:bg-zinc-800/50">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">Activity Log</h2>
                            <button
                                onClick={() => setAddingNote(true)}
                                className="rounded-lg bg-indigo-500 px-3 py-1.5 text-sm text-white hover:bg-indigo-600"
                            >
                                + Add Note
                            </button>
                        </div>

                        {addingNote && (
                            <div className="mb-4 space-y-2 rounded-lg border border-zinc-200 bg-zinc-50 p-4 dark:border-white/10 dark:bg-zinc-900">
                                <textarea
                                    value={newNote}
                                    onChange={(e) => setNewNote(e.target.value)}
                                    placeholder="Add a note about this influencer..."
                                    className="w-full rounded-lg border border-zinc-200 bg-white p-3 text-sm outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-zinc-800"
                                    rows={3}
                                    autoFocus
                                />
                                <div className="flex gap-2">
                                    <button onClick={handleAddNote} className="rounded-lg bg-indigo-500 px-3 py-1.5 text-sm text-white">
                                        Save Note
                                    </button>
                                    <button onClick={() => { setAddingNote(false); setNewNote(''); }} className="rounded-lg px-3 py-1.5 text-sm text-zinc-500">
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        )}

                        <div className="space-y-3">
                            {activities.length === 0 ? (
                                <p className="py-8 text-center text-sm text-zinc-500">No activities yet</p>
                            ) : (
                                activities.map((activity) => (
                                    <div key={activity.id} className="flex gap-3 border-b border-zinc-100 pb-3 last:border-0 dark:border-white/5">
                                        <div className="text-xl">{ACTIVITY_LABELS[activity.activity_type]?.icon || '📌'}</div>
                                        <div className="flex-1">
                                            <div className="font-medium text-zinc-900 dark:text-white">{activity.title}</div>
                                            {activity.description && (
                                                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{activity.description}</p>
                                            )}
                                            <p className="mt-1 text-xs text-zinc-400">{formatDate(activity.created_at)}</p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Outreach History - Coming Soon */}
                    <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-white/10 dark:bg-zinc-800/50">
                        <h2 className="mb-4 text-lg font-semibold text-zinc-900 dark:text-white">Outreach History</h2>
                        <p className="text-sm text-zinc-500">Coming soon: Email outreach tracking</p>
                    </div>
                </div>

                {/* Right Column - Details */}
                <div className="space-y-6">
                    {/* Contact Details */}
                    <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-white/10 dark:bg-zinc-800/50">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">Contact Details</h2>
                            {!editingContacts && (
                                <button onClick={() => setEditingContacts(true)} className="text-sm text-indigo-600 hover:underline">
                                    Edit
                                </button>
                            )}
                        </div>

                        {editingContacts ? (
                            <div className="space-y-3">
                                <input
                                    type="email"
                                    placeholder="Primary Email"
                                    value={contactForm.primary_email}
                                    onChange={(e) => setContactForm({ ...contactForm, primary_email: e.target.value })}
                                    className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-zinc-800"
                                />
                                <input
                                    type="tel"
                                    placeholder="Phone"
                                    value={contactForm.phone}
                                    onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                                    className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-zinc-800"
                                />
                                <input
                                    type="tel"
                                    placeholder="WhatsApp"
                                    value={contactForm.whatsapp}
                                    onChange={(e) => setContactForm({ ...contactForm, whatsapp: e.target.value })}
                                    className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-zinc-800"
                                />
                                <input
                                    type="text"
                                    placeholder="Instagram DM"
                                    value={contactForm.instagram_dm}
                                    onChange={(e) => setContactForm({ ...contactForm, instagram_dm: e.target.value })}
                                    className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-zinc-800"
                                />
                                <div className="flex gap-2">
                                    <button onClick={handleUpdateContacts} className="flex-1 rounded-lg bg-indigo-500 px-3 py-2 text-sm text-white">
                                        Save
                                    </button>
                                    <button onClick={() => setEditingContacts(false)} className="flex-1 rounded-lg border border-zinc-200 px-3 py-2 text-sm text-zinc-700 dark:border-white/10 dark:text-zinc-300">
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-2 text-sm">
                                <ContactRow icon="📧" label="Email" value={relationship?.primary_email || influencer.contact_email || 'Not set'} />
                                <ContactRow icon="📱" label="Phone" value={relationship?.phone || 'Not set'} />
                                <ContactRow icon="💬" label="WhatsApp" value={relationship?.whatsapp || 'Not set'} />
                                <ContactRow icon="📷" label="Instagram" value={relationship?.instagram_dm || `@${influencer.username}`} />
                            </div>
                        )}
                    </div>

                    {/* Notes */}
                    {relationship?.notes && (
                        <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-white/10 dark:bg-zinc-800/50">
                            <h2 className="mb-4 text-lg font-semibold text-zinc-900 dark:text-white">Notes</h2>
                            <div className="whitespace-pre-wrap text-sm text-zinc-600 dark:text-zinc-400">
                                {relationship.notes}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

// Helper Components
function StatCard({ label, value }: { label: string; value: React.ReactNode }) {
    return (
        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-zinc-800/50">
            <div className="text-xs font-medium uppercase tracking-wider text-zinc-500">{label}</div>
            <div className="mt-2 text-2xl font-bold text-zinc-900 dark:text-white">{value}</div>
        </div>
    );
}

function ContactRow({ icon, label, value }: { icon: string; label: string; value: string }) {
    return (
        <div className="flex items-center gap-2">
            <span className="text-lg">{icon}</span>
            <span className="font-medium text-zinc-700 dark:text-zinc-300">{label}:</span>
            <span className="text-zinc-600 dark:text-zinc-400">{value}</span>
        </div>
    );
}

// Utility Functions
function formatNumber(n: number): string {
    if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
    if (n >= 1_000) return (n / 1_000).toFixed(1).replace(/\.0$/, "") + "K";
    return n.toString();
}

function formatDate(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// Icons
function BackIcon() {
    return <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>;
}

function ShareIcon({ className = "h-5 w-5" }: { className?: string }) {
    return <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>;
}
