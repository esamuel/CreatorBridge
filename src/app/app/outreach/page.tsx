"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { OutreachCampaign } from "@/lib/types/outreach";
import { CAMPAIGN_STATUSES } from "@/lib/types/outreach";

export default function OutreachPage() {
  const [campaigns, setCampaigns] = useState<OutreachCampaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newCampaignName, setNewCampaignName] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const fetchCampaigns = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch("/api/outreach/campaigns");
      if (res.ok) {
        const { data } = await res.json();
        setCampaigns(data || []);
      } else {
        const { error: apiError } = await res.json();
        setError(apiError || "Failed to fetch campaigns");
      }
    } catch (err) {
      console.error("Failed to fetch campaigns:", err);
      setError("Network error. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCampaign = async () => {
    console.log("Create campaign clicked!", { newCampaignName });

    if (!newCampaignName.trim()) {
      setError("Campaign name is required");
      return;
    }

    try {
      setCreating(true);
      setError(null);

      console.log("Sending request to create campaign...");
      const res = await fetch("/api/outreach/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newCampaignName.trim() }),
      });

      console.log("Response status:", res.status);
      const responseData = await res.json();
      console.log("Response data:", responseData);

      if (res.ok) {
        console.log("Campaign created successfully!");
        setNewCampaignName("");
        setShowCreateModal(false);
        await fetchCampaigns();
      } else {
        setError(responseData.error || "Failed to create campaign");
      }
    } catch (err) {
      console.error("Failed to create campaign:", err);
      setError(err instanceof Error ? err.message : "Failed to create campaign");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-white">Outreach</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
            Manage your influencer outreach campaigns and track email performance
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 px-5 py-2.5 text-sm font-semibold text-white hover:from-indigo-600 hover:to-fuchsia-600"
        >
          <PlusIcon />
          New Campaign
        </button>
      </div>

      {/* Create Campaign Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 dark:border-white/10 dark:bg-zinc-800">
            <h2 className="text-xl font-semibold text-zinc-900 dark:text-white">Create New Campaign</h2>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              Give your outreach campaign a name to get started
            </p>
            <input
              type="text"
              value={newCampaignName}
              onChange={(e) => { setNewCampaignName(e.target.value); setError(null); }}
              placeholder="e.g. Summer 2026 Launch"
              className="mt-4 w-full rounded-lg border border-zinc-200 bg-white px-4 py-3 outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-zinc-900"
              autoFocus
              onKeyDown={(e) => e.key === "Enter" && !creating && handleCreateCampaign()}
              disabled={creating}
            />

            {error && (
              <div className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">
                {error}
              </div>
            )}
            <div className="mt-6 flex gap-3">
              <button
                onClick={handleCreateCampaign}
                disabled={creating || !newCampaignName.trim()}
                className="flex-1 rounded-lg bg-indigo-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {creating ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Creating...
                  </span>
                ) : (
                  "Create Campaign"
                )}
              </button>
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  setNewCampaignName("");
                  setError(null);
                }}
                disabled={creating}
                className="flex-1 rounded-lg border border-zinc-200 px-4 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:text-zinc-300 dark:hover:bg-white/5"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Campaigns List */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="flex items-center gap-3 text-zinc-500">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
            <span>Loading campaigns...</span>
          </div>
        </div>
      ) : campaigns.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-zinc-200 bg-zinc-50/50 py-16 text-center dark:border-white/10 dark:bg-zinc-900/50">
          <EmailIcon className="h-16 w-16 text-zinc-300 dark:text-zinc-600" />
          <h3 className="mt-4 text-lg font-semibold text-zinc-900 dark:text-white">No campaigns yet</h3>
          <p className="mt-2 max-w-sm text-sm text-zinc-600 dark:text-zinc-400">
            Create your first outreach campaign to start sending emails to influencers
          </p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 px-5 py-2.5 text-sm font-semibold text-white"
          >
            <PlusIcon />
            Create Campaign
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {campaigns.map((campaign) => (
            <CampaignCard key={campaign.id} campaign={campaign} />
          ))}
        </div>
      )}

      {/* Feature Overview */}
      <div className="mt-12 rounded-2xl border border-zinc-200 bg-gradient-to-br from-indigo-50 to-fuchsia-50 p-8 dark:border-white/10 dark:from-indigo-950/20 dark:to-fuchsia-950/20">
        <h2 className="text-xl font-semibold text-zinc-900 dark:text-white">How Outreach Works</h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-3">
          <FeatureStep
            number="1"
            title="Select Influencers"
            description="Choose influencers from your lists or search results"
          />
          <FeatureStep
            number="2"
            title="Customize Email"
            description="Use templates or write custom emails with personalization"
          />
          <FeatureStep
            number="3"
            title="Track & Follow Up"
            description="Monitor opens, clicks, and replies. Auto-follow-up if no response"
          />
        </div>
      </div>
    </div>
  );
}

function CampaignCard({ campaign }: { campaign: OutreachCampaign }) {
  const router = useRouter();
  const status = CAMPAIGN_STATUSES.find((s) => s.value === campaign.status);
  const openRate = campaign.total_sent > 0 ? ((campaign.total_opened / campaign.total_sent) * 100).toFixed(1) : '0';
  const replyRate = campaign.total_sent > 0 ? ((campaign.total_replied / campaign.total_sent) * 100).toFixed(1) : '0';

  return (
    <div className="group rounded-2xl border border-zinc-200 bg-white p-6 transition-all hover:border-indigo-300 hover:shadow-lg dark:border-white/10 dark:bg-zinc-800/50 dark:hover:border-indigo-500/50">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className="font-semibold text-zinc-900 dark:text-white">{campaign.name}</h3>
          {campaign.description && (
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{campaign.description}</p>
          )}
        </div>
        <span
          className="rounded-full px-3 py-1 text-xs font-medium"
          style={{
            backgroundColor: status?.color + '20',
            color: status?.color,
          }}
        >
          {status?.label}
        </span>
      </div>

      {/* Stats */}
      <div className="mt-6 grid grid-cols-3 gap-4 rounded-xl bg-zinc-50 p-4 dark:bg-zinc-900/50">
        <div className="text-center">
          <div className="text-2xl font-bold text-zinc-900 dark:text-white">{campaign.total_sent || 0}</div>
          <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Sent</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-indigo-500">{openRate}%</div>
          <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Opened</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-fuchsia-500">{replyRate}%</div>
          <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Replied</div>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-4 flex gap-2">
        <button
          onClick={() => router.push(`/app/outreach/campaigns/${campaign.id}`)}
          className="flex-1 rounded-lg bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-600"
        >
          View Details
        </button>
      </div>
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <div className="text-xs text-zinc-500">{label}</div>
      <div className="mt-1 text-lg font-semibold text-zinc-900 dark:text-white">{value}</div>
    </div>
  );
}

function FeatureStep({ number, title, description }: { number: string; title: string; description: string }) {
  return (
    <div className="flex gap-4">
      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-indigo-500 text-lg font-bold text-white">
        {number}
      </div>
      <div>
        <h3 className="font-semibold text-zinc-900 dark:text-white">{title}</h3>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{description}</p>
      </div>
    </div>
  );
}

function PlusIcon() {
  return <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>;
}

function EmailIcon({ className = "h-5 w-5" }: { className?: string }) {
  return <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>;
}
