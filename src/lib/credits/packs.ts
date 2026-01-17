export type CreditPack = {
  id: string;
  name: string;
  credits: number;
  priceUsd: number;
  badge?: "Best value" | "Starter" | "Popular";
};

// Phase 1: static pack definitions.
// Later: store these in Supabase or map to PayPal subscription/one-time products.
export const CREDIT_PACKS: CreditPack[] = [
  { id: "starter_200", name: "Starter", credits: 200, priceUsd: 19, badge: "Starter" },
  { id: "popular_600", name: "Popular", credits: 600, priceUsd: 49, badge: "Popular" },
  { id: "best_1500", name: "Best Value", credits: 1500, priceUsd: 99, badge: "Best value" },
];

