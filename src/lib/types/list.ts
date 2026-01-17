// List types
export interface List {
  id: string;
  workspace_id: string;
  name: string;
  description: string | null;
  color: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  // Computed fields
  influencer_count?: number;
}

export interface ListInfluencer {
  id: string;
  list_id: string;
  influencer_id: string;
  added_by: string | null;
  notes: string | null;
  tags: string[];
  status: "new" | "contacted" | "responded" | "declined" | "converted";
  created_at: string;
  // Joined influencer data
  influencer?: {
    id: string;
    username: string;
    full_name: string | null;
    avatar_url: string | null;
    followers: number;
    engagement_rate: number;
    platform: string;
    contact_email: string | null;
    niches: string[];
  };
}

export interface CreateListInput {
  name: string;
  description?: string;
  color?: string;
}

export interface UpdateListInput {
  name?: string;
  description?: string;
  color?: string;
}

export interface AddInfluencerToListInput {
  influencer_id: string;
  notes?: string;
  tags?: string[];
  status?: ListInfluencer["status"];
}

// Color presets for lists
export const LIST_COLORS = [
  { name: "Indigo", value: "#6366f1" },
  { name: "Rose", value: "#f43f5e" },
  { name: "Amber", value: "#f59e0b" },
  { name: "Emerald", value: "#10b981" },
  { name: "Sky", value: "#0ea5e9" },
  { name: "Violet", value: "#8b5cf6" },
  { name: "Pink", value: "#ec4899" },
  { name: "Teal", value: "#14b8a6" },
];

// Status options for influencers in lists
export const INFLUENCER_STATUSES = [
  { value: "new", label: "New", color: "bg-zinc-100 text-zinc-700" },
  { value: "contacted", label: "Contacted", color: "bg-blue-100 text-blue-700" },
  { value: "responded", label: "Responded", color: "bg-amber-100 text-amber-700" },
  { value: "declined", label: "Declined", color: "bg-red-100 text-red-700" },
  { value: "converted", label: "Converted", color: "bg-emerald-100 text-emerald-700" },
] as const;
