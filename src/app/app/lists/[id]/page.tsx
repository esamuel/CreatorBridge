"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import type { List, ListInfluencer } from "@/lib/types/list";
import { INFLUENCER_STATUSES, LIST_COLORS } from "@/lib/types/list";

interface ListWithInfluencers extends List {
  influencers: ListInfluencer[];
}

export default function ListDetailPage() {
  const params = useParams();
  const router = useRouter();
  const listId = params.id as string;
  
  const [list, setList] = useState<ListWithInfluencers | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingName, setEditingName] = useState(false);
  const [newName, setNewName] = useState("");

  const fetchList = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/lists/${listId}`);
      if (!res.ok) throw new Error("Failed to fetch list");
      const { data } = await res.json();
      setList(data);
      setNewName(data.name);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load list");
    } finally {
      setLoading(false);
    }
  }, [listId]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const handleUpdateName = async () => {
    if (!newName.trim() || newName === list?.name) {
      setEditingName(false);
      return;
    }
    try {
      const res = await fetch(`/api/lists/${listId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName }),
      });
      if (!res.ok) throw new Error("Failed to update list");
      setList((prev) => prev ? { ...prev, name: newName } : null);
      setEditingName(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to update list");
    }
  };

  const handleRemoveInfluencer = async (influencerId: string) => {
    try {
      const res = await fetch(`/api/lists/${listId}/influencers/${influencerId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to remove influencer");
      setList((prev) => prev ? { ...prev, influencers: prev.influencers.filter((i) => i.influencer_id !== influencerId), influencer_count: (prev.influencer_count || 1) - 1 } : null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to remove influencer");
    }
  };

  const handleUpdateStatus = async (influencerId: string, status: string) => {
    try {
      const res = await fetch(`/api/lists/${listId}/influencers/${influencerId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      setList((prev) => prev ? { ...prev, influencers: prev.influencers.map((i) => i.influencer_id === influencerId ? { ...i, status: status as ListInfluencer["status"] } : i) } : null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to update status");
    }
  };

  const handleDeleteList = async () => {
    if (!confirm("Are you sure you want to delete this list?")) return;
    try {
      const res = await fetch(`/api/lists/${listId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete list");
      router.push("/app/lists");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to delete list");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex items-center gap-3 text-zinc-500">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
          <span>Loading list...</span>
        </div>
      </div>
    );
  }

  if (!list) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <h2 className="text-xl font-semibold text-zinc-900 dark:text-white">List not found</h2>
        <Link href="/app/lists" className="mt-4 text-indigo-600 hover:underline">← Back to lists</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Link href="/app/lists" className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-white/10">
            <BackIcon />
          </Link>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl" style={{ backgroundColor: `${list.color}20` }}>
            <ListIcon style={{ color: list.color }} />
          </div>
          <div>
            {editingName ? (
              <div className="flex items-center gap-2">
                <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)} className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-lg font-bold outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-zinc-800" autoFocus onKeyDown={(e) => e.key === "Enter" && handleUpdateName()} />
                <button onClick={handleUpdateName} className="rounded-lg bg-indigo-500 px-3 py-1.5 text-sm text-white">Save</button>
                <button onClick={() => { setEditingName(false); setNewName(list.name); }} className="rounded-lg px-3 py-1.5 text-sm text-zinc-500">Cancel</button>
              </div>
            ) : (
              <h1 onClick={() => setEditingName(true)} className="cursor-pointer text-2xl font-bold text-zinc-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400">{list.name}</h1>
            )}
            <p className="text-sm text-zinc-500 dark:text-zinc-400">{list.influencer_count || 0} creators</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/app/search" className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-300">
            <PlusIcon /> Add Creators
          </Link>
          <button onClick={handleDeleteList} className="rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 dark:border-red-500/30 dark:bg-zinc-800 dark:hover:bg-red-500/10">
            Delete List
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">
          {error}
          <button onClick={() => setError(null)} className="ml-2 underline">Dismiss</button>
        </div>
      )}

      {/* Empty State */}
      {list.influencers.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-zinc-200 bg-zinc-50/50 py-16 text-center dark:border-white/10 dark:bg-zinc-900/50">
          <UsersIcon className="h-12 w-12 text-zinc-300 dark:text-zinc-600" />
          <h3 className="mt-4 text-lg font-semibold text-zinc-900 dark:text-white">No creators in this list</h3>
          <p className="mt-2 max-w-sm text-sm text-zinc-600 dark:text-zinc-400">Add creators from the search page to start building your list.</p>
          <Link href="/app/search" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 px-5 py-2.5 text-sm font-semibold text-white">
            <SearchIcon /> Find Creators
          </Link>
        </div>
      )}

      {/* Influencers Table */}
      {list.influencers.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-white/10 dark:bg-zinc-800/50">
          <table className="w-full">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50 dark:border-white/10 dark:bg-zinc-900/50">
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500">Creator</th>
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500">Platform</th>
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500">Followers</th>
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500">Engagement</th>
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500">Status</th>
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-white/10">
              {list.influencers.map((item) => (
                <tr key={item.id} className="hover:bg-zinc-50 dark:hover:bg-white/5">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-700">
                        {item.influencer?.avatar_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={item.influencer.avatar_url} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-sm font-medium text-zinc-400">
                            {item.influencer?.username?.[0]?.toUpperCase() || "?"}
                          </div>
                        )}
                      </div>
                      <div>
                        <div className="font-medium text-zinc-900 dark:text-white">{item.influencer?.full_name || item.influencer?.username}</div>
                        <div className="text-sm text-zinc-500">@{item.influencer?.username}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-pink-100 px-2.5 py-1 text-xs font-medium text-pink-700 dark:bg-pink-500/20 dark:text-pink-300">
                      <InstagramIcon /> Instagram
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-zinc-900 dark:text-white">{formatNumber(item.influencer?.followers || 0)}</td>
                  <td className="px-6 py-4 text-sm font-medium text-emerald-600 dark:text-emerald-400">{item.influencer?.engagement_rate?.toFixed(2)}%</td>
                  <td className="px-6 py-4">
                    <select value={item.status} onChange={(e) => handleUpdateStatus(item.influencer_id, e.target.value)} className={`rounded-full px-3 py-1 text-xs font-medium outline-none ${INFLUENCER_STATUSES.find((s) => s.value === item.status)?.color || "bg-zinc-100 text-zinc-700"}`}>
                      {INFLUENCER_STATUSES.map((s) => (
                        <option key={s.value} value={s.value}>{s.label}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-6 py-4">
                    <button onClick={() => handleRemoveInfluencer(item.influencer_id)} className="rounded-lg p-2 text-zinc-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10">
                      <TrashIcon />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function formatNumber(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1).replace(/\.0$/, "") + "K";
  return n.toString();
}

function BackIcon() { return <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>; }
function ListIcon({ style }: { style?: React.CSSProperties }) { return <svg className="h-6 w-6" style={style} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" /></svg>; }
function PlusIcon() { return <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>; }
function TrashIcon() { return <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>; }
function UsersIcon({ className = "h-5 w-5" }: { className?: string }) { return <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>; }
function SearchIcon() { return <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>; }
function InstagramIcon() { return <svg className="h-3 w-3" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073z"/></svg>; }
