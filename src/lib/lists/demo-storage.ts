import type { List, ListInfluencer } from "@/lib/types/list";

// In-memory storage for demo mode (when database FK constraints prevent workspace creation)
export const inMemoryLists: Map<string, List & { influencer_count: number }> = new Map();
export const inMemoryListInfluencers: Map<string, ListInfluencer[]> = new Map(); // key = list_id
export let useInMemoryMode = false;

export function setInMemoryMode(value: boolean) {
  useInMemoryMode = value;
}

export function getListInfluencers(listId: string): ListInfluencer[] {
  return inMemoryListInfluencers.get(listId) || [];
}

export function addInfluencerToList(
  listId: string,
  influencerId: string,
  influencerData: ListInfluencer["influencer"]
): ListInfluencer {
  const existing = inMemoryListInfluencers.get(listId) || [];
  
  // Check if already exists
  const existingIndex = existing.findIndex((li) => li.influencer_id === influencerId);
  if (existingIndex >= 0) {
    return existing[existingIndex];
  }
  
  const newEntry: ListInfluencer = {
    id: crypto.randomUUID(),
    list_id: listId,
    influencer_id: influencerId,
    added_by: null,
    notes: null,
    tags: [],
    status: "new",
    created_at: new Date().toISOString(),
    influencer: influencerData,
  };
  
  existing.push(newEntry);
  inMemoryListInfluencers.set(listId, existing);
  
  // Update count on list
  const list = inMemoryLists.get(listId);
  if (list) {
    list.influencer_count = existing.length;
  }
  
  return newEntry;
}

export function removeInfluencerFromList(listId: string, influencerId: string): boolean {
  const existing = inMemoryListInfluencers.get(listId) || [];
  const filtered = existing.filter((li) => li.influencer_id !== influencerId);
  
  if (filtered.length === existing.length) {
    return false; // Nothing removed
  }
  
  inMemoryListInfluencers.set(listId, filtered);
  
  // Update count on list
  const list = inMemoryLists.get(listId);
  if (list) {
    list.influencer_count = filtered.length;
  }
  
  return true;
}

export function updateInfluencerInList(
  listId: string,
  influencerId: string,
  updates: { notes?: string; tags?: string[]; status?: ListInfluencer["status"] }
): ListInfluencer | null {
  const existing = inMemoryListInfluencers.get(listId) || [];
  const index = existing.findIndex((li) => li.influencer_id === influencerId);
  
  if (index < 0) {
    return null;
  }
  
  if (updates.notes !== undefined) existing[index].notes = updates.notes;
  if (updates.tags !== undefined) existing[index].tags = updates.tags;
  if (updates.status !== undefined) existing[index].status = updates.status;
  
  inMemoryListInfluencers.set(listId, existing);
  return existing[index];
}
