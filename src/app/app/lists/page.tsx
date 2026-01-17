"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { List } from "@/lib/types/list";
import { LIST_COLORS } from "@/lib/types/list";

export default function ListsPage() {
  const [lists, setLists] = useState<List[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const fetchLists = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/lists");
      if (!res.ok) throw new Error("Failed to fetch lists");
      const { data } = await res.json();
      setLists(data || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load lists");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLists();
  }, [fetchLists]);

  const handleCreateList = async (name: string, description: string, color: string) => {
    try {
      const res = await fetch("/api/lists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description, color }),
      });
      if (!res.ok) throw new Error("Failed to create list");
      const { data } = await res.json();
      setLists((prev) => [data, ...prev]);
      setShowCreateModal(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create list");
    }
  };

  const handleDeleteList = async (id: string) => {
    if (!confirm("Are you sure you want to delete this list?")) return;
    try {
      const res = await fetch(`/api/lists/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete list");
      setLists((prev) => prev.filter((l) => l.id !== id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to delete list");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">My Lists</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">Organize and manage your saved creators</p>
        </div>
        <button onClick={() => setShowCreateModal(true)} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:from-indigo-600 hover:to-fuchsia-600 transition-all">
          <PlusIcon />
          Create List
        </button>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">
          {error}
          <button onClick={() => setError(null)} className="ml-2 underline">Dismiss</button>
        </div>
      )}

      {loading && (
        <div className="flex items-center justify-center py-20">
          <div className="flex items-center gap-3 text-zinc-500">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
            <span>Loading lists...</span>
          </div>
        </div>
      )}

      {!loading && lists.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-zinc-200 bg-zinc-50/50 py-16 text-center dark:border-white/10 dark:bg-zinc-900/50">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-100 to-fuchsia-100 dark:from-indigo-500/20 dark:to-fuchsia-500/20">
            <ListIcon className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-zinc-900 dark:text-white">No lists yet</h3>
          <p className="mt-2 max-w-sm text-sm text-zinc-600 dark:text-zinc-400">Create your first list to start organizing influencers.</p>
          <button onClick={() => setShowCreateModal(true)} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm">
            <PlusIcon />
            Create Your First List
          </button>
        </div>
      )}

      {!loading && lists.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {lists.map((list) => (
            <ListCard key={list.id} list={list} onDelete={() => handleDeleteList(list.id)} />
          ))}
        </div>
      )}

      {showCreateModal && <CreateListModal onClose={() => setShowCreateModal(false)} onCreate={handleCreateList} />}
    </div>
  );
}

function ListCard({ list, onDelete }: { list: List; onDelete: () => void }) {
  const [showMenu, setShowMenu] = useState(false);
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition-all hover:shadow-lg dark:border-white/10 dark:bg-zinc-800/50">
      <div className="h-2" style={{ backgroundColor: list.color }} />
      <div className="p-5">
        <div className="absolute right-3 top-5">
          <button onClick={() => setShowMenu(!showMenu)} className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-white/10">
            <DotsIcon />
          </button>
          {showMenu && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
              <div className="absolute right-0 top-8 z-20 w-36 rounded-xl border border-zinc-200 bg-white py-1 shadow-lg dark:border-white/10 dark:bg-zinc-800">
                <Link href={`/app/lists/${list.id}`} className="flex w-full items-center gap-2 px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-white/5">
                  <ViewIcon /> View
                </Link>
                <button onClick={() => { setShowMenu(false); onDelete(); }} className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10">
                  <TrashIcon /> Delete
                </button>
              </div>
            </>
          )}
        </div>
        <div className="flex h-12 w-12 items-center justify-center rounded-xl" style={{ backgroundColor: `${list.color}20` }}>
          <ListIcon className="h-6 w-6" style={{ color: list.color }} />
        </div>
        <Link href={`/app/lists/${list.id}`}>
          <h3 className="mt-4 text-lg font-semibold text-zinc-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400">{list.name}</h3>
        </Link>
        {list.description && <p className="mt-1 line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">{list.description}</p>}
        <div className="mt-4 flex items-center gap-1.5 text-sm text-zinc-500 dark:text-zinc-400">
          <UsersIcon />
          <span>{list.influencer_count || 0} creator{list.influencer_count !== 1 ? "s" : ""}</span>
        </div>
        <Link href={`/app/lists/${list.id}`} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-white/5">
          View List <ArrowRightIcon />
        </Link>
      </div>
    </div>
  );
}

function CreateListModal({ onClose, onCreate }: { onClose: () => void; onCreate: (name: string, description: string, color: string) => void }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState(LIST_COLORS[0].value);
  const [creating, setCreating] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setCreating(true);
    await onCreate(name, description, color);
    setCreating(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="absolute inset-0" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:bg-zinc-800">
        <h2 className="text-xl font-bold text-zinc-900 dark:text-white">Create New List</h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">Organize your favorite creators into lists</p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">List Name *</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Fashion Influencers" className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-4 text-sm outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-zinc-900" required />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What's this list for?" rows={3} className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-zinc-900" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">Color</label>
            <div className="flex flex-wrap gap-2">
              {LIST_COLORS.map((c) => (
                <button key={c.value} type="button" onClick={() => setColor(c.value)} className={`h-8 w-8 rounded-full transition-transform ${color === c.value ? "scale-110 ring-2 ring-offset-2 ring-zinc-400" : "hover:scale-105"}`} style={{ backgroundColor: c.value }} title={c.name} />
              ))}
            </div>
          </div>
          <div className="flex gap-3 pt-4">
            <button type="button" onClick={onClose} className="flex-1 rounded-xl border border-zinc-200 bg-white py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-300">Cancel</button>
            <button type="submit" disabled={!name.trim() || creating} className="flex-1 rounded-xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{creating ? "Creating..." : "Create List"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function PlusIcon() { return <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>; }
function ListIcon({ className = "h-5 w-5", style }: { className?: string; style?: React.CSSProperties }) { return <svg className={className} style={style} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" /></svg>; }
function DotsIcon() { return <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" /></svg>; }
function ViewIcon() { return <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>; }
function TrashIcon() { return <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>; }
function UsersIcon() { return <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>; }
function ArrowRightIcon() { return <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>; }
