'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import {
    CreatorProduct,
    ContentSequence,
    PartnershipProposal,
    ProductType
} from '@/lib/marketing-engine/types';

// Define the Creator Profile type (simplified for frontend state)
export interface CreatorProfile {
    id: string;
    username: string;
    displayName: string;
    platform: 'instagram' | 'youtube' | 'tiktok';
    followers: number;
    engagementRate: number;
    avatarUrl: string;
    niche: string;
}

// Default demo creator
export const DEMO_CREATOR: CreatorProfile = {
    id: 'creator_123',
    username: 'fitness_sarah',
    displayName: 'Sarah Fitness',
    platform: 'instagram',
    followers: 125000,
    engagementRate: 4.2,
    avatarUrl: '/images/avatars/sarah.jpg', // Placeholder
    niche: 'Fitness & Wellness'
};

interface MarketingEngineState {
    creator: CreatorProfile;
    selectedProduct: CreatorProduct | null;
    contentSequence: ContentSequence | null;
    proposal: PartnershipProposal | null;
}

interface MarketingEngineContextType extends MarketingEngineState {
    setCreator: (creator: CreatorProfile) => void;
    setSelectedProduct: (product: CreatorProduct) => void;
    setContentSequence: (sequence: ContentSequence) => void;
    setProposal: (proposal: PartnershipProposal) => void;
    resetState: () => void;
}

const MarketingEngineContext = createContext<MarketingEngineContextType | undefined>(undefined);

export function MarketingEngineProvider({ children }: { children: ReactNode }) {
    const [creator, setCreator] = useState<CreatorProfile>(DEMO_CREATOR);
    const [selectedProduct, setSelectedProduct] = useState<CreatorProduct | null>(null);
    const [contentSequence, setContentSequence] = useState<ContentSequence | null>(null);
    const [proposal, setProposal] = useState<PartnershipProposal | null>(null);

    const resetState = () => {
        setCreator(DEMO_CREATOR);
        setSelectedProduct(null);
        setContentSequence(null);
        setProposal(null);
    };

    const value = {
        creator,
        selectedProduct,
        contentSequence,
        proposal,
        setCreator,
        setSelectedProduct,
        setContentSequence,
        setProposal,
        resetState
    };

    return (
        <MarketingEngineContext.Provider value={value}>
            {children}
        </MarketingEngineContext.Provider>
    );
}

export function useMarketingEngine() {
    const context = useContext(MarketingEngineContext);
    if (context === undefined) {
        throw new Error('useMarketingEngine must be used within a MarketingEngineProvider');
    }
    return context;
}
