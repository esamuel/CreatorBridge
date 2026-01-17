"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

interface Campaign {
    id: string;
    name: string;
    status: string;
    goal?: string;
    created_at: string;
}

interface Influencer {
    id: string;
    full_name: string;
    username: string;
    platform: string;
    followers: number;
    engagement_rate: number;
    avatar_url?: string;
    niches?: string[];
}

interface CampaignInfluencer {
    id: string;
    influencer_id: string;
    email_status: string;
    email_subject?: string;
    email_body?: string;
    influencer?: Influencer;
}

interface GeneratedEmail {
    campaign_influencer_id: string;
    influencer: Influencer;
    subject: string;
    body: string;
    status: "generating" | "ready" | "error";
    error?: string;
}

export default function CampaignDetailPage() {
    const params = useParams();
    const router = useRouter();
    const campaignId = params.id as string;

    const [campaign, setCampaign] = useState<Campaign | null>(null);
    const [influencers, setInfluencers] = useState<CampaignInfluencer[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddInfluencers, setShowAddInfluencers] = useState(false);
    const [showEmailGenerator, setShowEmailGenerator] = useState(false);
    const [selectedInfluencers, setSelectedInfluencers] = useState<string[]>([]);
    const [viewingEmail, setViewingEmail] = useState<CampaignInfluencer | null>(null);

    useEffect(() => {
        fetchCampaignData();
    }, [campaignId]);

    const fetchCampaignData = async () => {
        try {
            const campaignRes = await fetch(`/api/outreach/campaigns/${campaignId}`);
            const campaignData = await campaignRes.json();
            setCampaign(campaignData.data);

            const influencersRes = await fetch(`/api/outreach/campaigns/${campaignId}/influencers`);
            const influencersData = await influencersRes.json();
            setInfluencers(influencersData.data || []);
        } catch (error) {
            console.error("Error fetching campaign:", error);
        } finally {
            setLoading(false);
        }
    };

    const toggleInfluencerSelection = (id: string) => {
        setSelectedInfluencers(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-gray-500">Loading campaign...</div>
            </div>
        );
    }

    if (!campaign) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-gray-500">Campaign not found</div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto p-6 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <button
                        onClick={() => router.push("/app/outreach")}
                        className="text-sm text-gray-500 hover:text-gray-700 mb-2 flex items-center gap-1"
                    >
                        ← Back to Campaigns
                    </button>
                    <h1 className="text-3xl font-bold text-gray-900">{campaign.name}</h1>
                    <p className="text-gray-500 mt-1">
                        Status: <span className="capitalize font-medium">{campaign.status}</span>
                    </p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => setShowAddInfluencers(true)}
                        className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700 font-medium"
                    >
                        + Add Influencers
                    </button>
                    <button
                        onClick={() => setShowEmailGenerator(true)}
                        disabled={selectedInfluencers.length === 0}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        <span>🤖</span>
                        Generate Emails ({selectedInfluencers.length})
                    </button>
                </div>
            </div>

            {/* Campaign Info */}
            {campaign.goal && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h3 className="font-semibold text-blue-900 mb-1">Campaign Goal</h3>
                    <p className="text-blue-700">{campaign.goal}</p>
                </div>
            )}

            {/* Influencers List */}
            <div className="bg-white rounded-lg border border-gray-200">
                <div className="p-4 border-b border-gray-200">
                    <h2 className="text-xl font-semibold text-gray-900">
                        Influencers ({influencers.length})
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                        Select influencers to generate personalized emails
                    </p>
                </div>

                {influencers.length === 0 ? (
                    <div className="p-12 text-center">
                        <p className="text-gray-500 mb-4">No influencers added yet</p>
                        <button
                            onClick={() => setShowAddInfluencers(true)}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                        >
                            Add Influencers from Lists
                        </button>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-200">
                        {influencers.map((ci) => (
                            <div
                                key={ci.id}
                                className="p-4 hover:bg-gray-50 flex items-center gap-4"
                            >
                                <input
                                    type="checkbox"
                                    checked={selectedInfluencers.includes(ci.id)}
                                    onChange={() => toggleInfluencerSelection(ci.id)}
                                    className="w-4 h-4 text-blue-600 rounded"
                                />

                                {ci.influencer?.avatar_url && (
                                    <img
                                        src={ci.influencer.avatar_url}
                                        alt={ci.influencer.full_name}
                                        className="w-12 h-12 rounded-full object-cover"
                                    />
                                )}

                                <div className="flex-1">
                                    <h3 className="font-semibold text-gray-900">
                                        {ci.influencer?.full_name || "Unknown"}
                                    </h3>
                                    <p className="text-sm text-gray-500">
                                        @{ci.influencer?.username} • {ci.influencer?.followers?.toLocaleString()} followers
                                    </p>
                                </div>

                                <div className="text-right flex items-center gap-2">
                                    <span
                                        className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${ci.email_status === "sent"
                                            ? "bg-green-100 text-green-700"
                                            : ci.email_status === "draft"
                                                ? "bg-yellow-100 text-yellow-700"
                                                : "bg-gray-100 text-gray-700"
                                            }`}
                                    >
                                        {ci.email_status || "Not contacted"}
                                    </span>
                                    {ci.email_status === "draft" && ci.email_subject && (
                                        <button
                                            onClick={() => setViewingEmail(ci)}
                                            className="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 font-medium"
                                        >
                                            View Email
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Add Influencers Modal */}
            {showAddInfluencers && (
                <AddInfluencersModal
                    campaignId={campaignId}
                    onClose={() => {
                        setShowAddInfluencers(false);
                        fetchCampaignData();
                    }}
                />
            )}

            {/* Email Generator Modal */}
            {showEmailGenerator && (
                <EmailGeneratorModal
                    campaign={campaign}
                    selectedInfluencers={influencers.filter(ci => selectedInfluencers.includes(ci.id))}
                    onClose={() => {
                        setShowEmailGenerator(false);
                        setSelectedInfluencers([]);
                        fetchCampaignData();
                    }}
                />
            )}

            {/* View Email Modal */}
            {viewingEmail && (
                <ViewEmailModal
                    campaignInfluencer={viewingEmail}
                    campaignId={campaignId}
                    onClose={() => setViewingEmail(null)}
                    onUpdate={fetchCampaignData}
                />
            )}
        </div>
    );
}

function AddInfluencersModal({ campaignId, onClose }: { campaignId: string; onClose: () => void }) {
    const [lists, setLists] = useState<any[]>([]);
    const [selectedList, setSelectedList] = useState<string>("");
    const [listInfluencers, setListInfluencers] = useState<any[]>([]);
    const [selectedInfluencers, setSelectedInfluencers] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [adding, setAdding] = useState(false);

    useEffect(() => {
        fetchLists();
    }, []);

    const fetchLists = async () => {
        try {
            const res = await fetch("/api/lists");
            const data = await res.json();
            setLists(data.data || []);
        } catch (error) {
            console.error("Error fetching lists:", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchListInfluencers = async (listId: string) => {
        try {
            const res = await fetch(`/api/lists/${listId}/influencers`);
            const data = await res.json();
            setListInfluencers(data.data || []);
        } catch (error) {
            console.error("Error fetching list influencers:", error);
        }
    };

    const handleListChange = (listId: string) => {
        setSelectedList(listId);
        setSelectedInfluencers([]);
        if (listId) {
            fetchListInfluencers(listId);
        } else {
            setListInfluencers([]);
        }
    };

    const handleAddInfluencers = async () => {
        if (selectedInfluencers.length === 0) return;

        setAdding(true);
        try {
            await fetch(`/api/outreach/campaigns/${campaignId}/influencers`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ influencer_ids: selectedInfluencers }),
            });
            onClose();
        } catch (error) {
            console.error("Error adding influencers:", error);
        } finally {
            setAdding(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
                <h2 className="text-xl font-bold mb-4">Add Influencers from Lists</h2>

                {loading ? (
                    <div className="text-center py-8 text-gray-500">Loading lists...</div>
                ) : (
                    <>
                        <select
                            value={selectedList}
                            onChange={(e) => handleListChange(e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 mb-4"
                        >
                            <option value="">Select a list...</option>
                            {lists.map((list) => (
                                <option key={list.id} value={list.id}>
                                    {list.name} ({list.influencer_count || 0} influencers)
                                </option>
                            ))}
                        </select>

                        {listInfluencers.length > 0 && (
                            <div className="border border-gray-200 rounded-lg divide-y max-h-96 overflow-y-auto">
                                {listInfluencers.map((item) => (
                                    <label key={item.influencer_id} className="flex items-center gap-3 p-3 hover:bg-gray-50 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={selectedInfluencers.includes(item.influencer_id)}
                                            onChange={(e) => {
                                                if (e.target.checked) {
                                                    setSelectedInfluencers([...selectedInfluencers, item.influencer_id]);
                                                } else {
                                                    setSelectedInfluencers(selectedInfluencers.filter(id => id !== item.influencer_id));
                                                }
                                            }}
                                            className="w-4 h-4"
                                        />
                                        <div className="flex-1">
                                            <div className="font-medium">{item.influencer?.full_name}</div>
                                            <div className="text-sm text-gray-500">@{item.influencer?.username}</div>
                                        </div>
                                    </label>
                                ))}
                            </div>
                        )}
                    </>
                )}

                <div className="flex gap-3 mt-6">
                    <button
                        onClick={onClose}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleAddInfluencers}
                        disabled={selectedInfluencers.length === 0 || adding}
                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                    >
                        {adding ? "Adding..." : `Add ${selectedInfluencers.length} Influencer(s)`}
                    </button>
                </div>
            </div>
        </div>
    );
}

function EmailGeneratorModal({
    campaign,
    selectedInfluencers,
    onClose,
}: {
    campaign: Campaign;
    selectedInfluencers: CampaignInfluencer[];
    onClose: () => void;
}) {
    const [generatedEmails, setGeneratedEmails] = useState<GeneratedEmail[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [brandInfo, setBrandInfo] = useState("");
    const [tone, setTone] = useState("professional");
    const [generating, setGenerating] = useState(false);
    const [saving, setSaving] = useState(false);

    const currentEmail = generatedEmails[currentIndex];

    const handleGenerate = async () => {
        setGenerating(true);

        // Initialize with "generating" status
        const initialEmails: GeneratedEmail[] = selectedInfluencers.map(ci => ({
            campaign_influencer_id: ci.id,
            influencer: ci.influencer!,
            subject: "",
            body: "",
            status: "generating",
        }));
        setGeneratedEmails(initialEmails);

        // Generate emails one by one
        for (let i = 0; i < selectedInfluencers.length; i++) {
            const ci = selectedInfluencers[i];
            try {
                const res = await fetch("/api/outreach/generate-email", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        influencer_id: ci.influencer_id,
                        campaign_id: campaign.id,
                        brand_info: brandInfo,
                        tone,
                    }),
                });

                const data = await res.json();

                setGeneratedEmails(prev => prev.map((email, idx) =>
                    idx === i
                        ? { ...email, ...data.data, status: "ready" as const }
                        : email
                ));
            } catch (error) {
                console.error("Error generating email:", error);
                setGeneratedEmails(prev => prev.map((email, idx) =>
                    idx === i
                        ? { ...email, status: "error" as const, error: "Failed to generate" }
                        : email
                ));
            }
        }

        setGenerating(false);
    };

    const handleSave = async () => {
        if (!currentEmail || currentEmail.status !== "ready") return;

        setSaving(true);
        try {
            await fetch(`/api/outreach/campaigns/${campaign.id}/influencers/${currentEmail.campaign_influencer_id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email_subject: currentEmail.subject,
                    email_body: currentEmail.body,
                    email_status: "draft",
                }),
            });

            // Move to next or close if last
            if (currentIndex < generatedEmails.length - 1) {
                setCurrentIndex(currentIndex + 1);
            } else {
                onClose();
            }
        } catch (error) {
            console.error("Error saving email:", error);
        } finally {
            setSaving(false);
        }
    };

    const updateCurrentEmail = (field: "subject" | "body", value: string) => {
        setGeneratedEmails(prev => prev.map((email, idx) =>
            idx === currentIndex ? { ...email, [field]: value } : email
        ));
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold flex items-center gap-2">
                        <span>🤖</span>
                        AI Email Generator
                    </h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700 text-2xl">
                        ×
                    </button>
                </div>

                {generatedEmails.length === 0 ? (
                    <>
                        <div className="space-y-4 mb-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Brand/Product Info (Optional)
                                </label>
                                <textarea
                                    value={brandInfo}
                                    onChange={(e) => setBrandInfo(e.target.value)}
                                    placeholder="e.g., We're a sustainable fashion brand launching a new summer collection..."
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2 h-24 resize-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Email Tone
                                </label>
                                <select
                                    value={tone}
                                    onChange={(e) => setTone(e.target.value)}
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2"
                                >
                                    <option value="professional">Professional</option>
                                    <option value="casual">Casual & Friendly</option>
                                    <option value="enthusiastic">Enthusiastic</option>
                                </select>
                            </div>
                        </div>

                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                            <p className="text-sm text-blue-900">
                                ✨ AI will generate personalized emails for {selectedInfluencers.length} influencer(s) based on their profile, niche, and audience.
                            </p>
                        </div>

                        <button
                            onClick={handleGenerate}
                            disabled={generating}
                            className="w-full bg-blue-600 text-white rounded-lg px-6 py-3 font-medium hover:bg-blue-700 disabled:opacity-50"
                        >
                            {generating ? "Generating..." : `Generate ${selectedInfluencers.length} Email(s)`}
                        </button>
                    </>
                ) : (
                    <>
                        {/* Progress */}
                        <div className="mb-6">
                            <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                                <span>Email {currentIndex + 1} of {generatedEmails.length}</span>
                                <span>{currentEmail?.influencer.full_name}</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                                <div
                                    className="bg-blue-600 h-2 rounded-full transition-all"
                                    style={{ width: `${((currentIndex + 1) / generatedEmails.length) * 100}%` }}
                                />
                            </div>
                        </div>

                        {currentEmail?.status === "generating" ? (
                            <div className="text-center py-12">
                                <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent mb-4" />
                                <p className="text-gray-600">Generating personalized email...</p>
                            </div>
                        ) : currentEmail?.status === "error" ? (
                            <div className="text-center py-12">
                                <p className="text-red-600">❌ {currentEmail.error}</p>
                                <button
                                    onClick={() => setCurrentIndex(currentIndex + 1)}
                                    className="mt-4 px-4 py-2 bg-gray-200 rounded-lg"
                                >
                                    Skip to Next
                                </button>
                            </div>
                        ) : (
                            <>
                                {/* Email Preview */}
                                <div className="space-y-4 mb-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Subject Line
                                        </label>
                                        <input
                                            type="text"
                                            value={currentEmail?.subject || ""}
                                            onChange={(e) => updateCurrentEmail("subject", e.target.value)}
                                            className="w-full border border-gray-300 rounded-lg px-4 py-2"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Email Body
                                        </label>
                                        <textarea
                                            value={currentEmail?.body || ""}
                                            onChange={(e) => updateCurrentEmail("body", e.target.value)}
                                            className="w-full border border-gray-300 rounded-lg px-4 py-2 h-64 resize-none font-mono text-sm"
                                        />
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex gap-3">
                                    {currentIndex > 0 && (
                                        <button
                                            onClick={() => setCurrentIndex(currentIndex - 1)}
                                            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                                        >
                                            ← Previous
                                        </button>
                                    )}
                                    <button
                                        onClick={handleSave}
                                        disabled={saving}
                                        className="flex-1 bg-blue-600 text-white rounded-lg px-6 py-2 font-medium hover:bg-blue-700 disabled:opacity-50"
                                    >
                                        {saving ? "Saving..." : currentIndex < generatedEmails.length - 1 ? "Save & Next →" : "Save & Finish"}
                                    </button>
                                </div>
                            </>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

// View Email Modal Component
function ViewEmailModal({
    campaignInfluencer,
    campaignId,
    onClose,
    onUpdate,
}: {
    campaignInfluencer: CampaignInfluencer;
    campaignId: string;
    onClose: () => void;
    onUpdate: () => void;
}) {
    const [subject, setSubject] = useState(campaignInfluencer.email_subject || "");
    const [body, setBody] = useState(campaignInfluencer.email_body || "");
    const [saving, setSaving] = useState(false);
    const [copied, setCopied] = useState(false);

    const handleSave = async () => {
        setSaving(true);
        try {
            await fetch(`/api/outreach/campaigns/${campaignId}/influencers/${campaignInfluencer.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email_subject: subject,
                    email_body: body,
                }),
            });
            onUpdate();
            onClose();
        } catch (error) {
            console.error("Error saving email:", error);
        } finally {
            setSaving(false);
        }
    };

    const handleCopy = () => {
        const emailText = `Subject: ${subject}\n\n${body}`;
        navigator.clipboard.writeText(emailText);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 max-w-3xl w-full max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h2 className="text-2xl font-bold">Draft Email</h2>
                        <p className="text-sm text-gray-500 mt-1">
                            To: {campaignInfluencer.influencer?.full_name} (@{campaignInfluencer.influencer?.username})
                        </p>
                    </div>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700 text-2xl">
                        ×
                    </button>
                </div>

                <div className="space-y-4 mb-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Subject Line
                        </label>
                        <input
                            type="text"
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-4 py-2"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Email Body
                        </label>
                        <textarea
                            value={body}
                            onChange={(e) => setBody(e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 h-64 resize-none font-mono text-sm"
                        />
                    </div>
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={handleCopy}
                        className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                        {copied ? "✓ Copied!" : "📋 Copy Email"}
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="flex-1 bg-blue-600 text-white rounded-lg px-6 py-2 font-medium hover:bg-blue-700 disabled:opacity-50"
                    >
                        {saving ? "Saving..." : "Save Changes"}
                    </button>
                </div>
            </div>
        </div>
    );
}
