// Marketing Engine TypeScript Types

// =====================================================
// PRODUCT TYPES
// =====================================================

export type ProductType =
    | 'digital_course'
    | 'ebook'
    | 'coaching'
    | 'membership'
    | 'physical_product'
    | 'workshop'
    | 'template_pack'
    | 'community_access';

export type ProductStatus = 'draft' | 'proposed' | 'in_development' | 'launched' | 'archived';

export interface ProductModule {
    name: string;
    description: string;
    duration?: string;
    items: string[];
}

export interface ProductOutline {
    modules: ProductModule[];
    deliverables: string[];
    bonuses?: string[];
    timeline?: string;
}

export interface AudienceAnalysis {
    targetDemographic: {
        ageRange: string;
        gender: string;
        location?: string;
        interests: string[];
    };
    painPoints: string[];
    desires: string[];
    budgetRange: {
        min: number;
        max: number;
    };
    competitionAnalysis?: {
        marketGap: string;
        yourAdvantage: string;
        differentiation: string;
    };
}

export interface PricingTier {
    name: string;
    price: number;
    description: string;
    features: string[];
    recommended?: boolean;
}

export interface CreatorProduct {
    id: string;
    influencer_id: string;
    campaign_id?: string;
    product_name: string;
    product_type: ProductType;
    product_description?: string;
    product_outline: ProductOutline;
    audience_analysis: AudienceAnalysis;
    confidence_score?: number;
    revenue_projection_min?: number;
    revenue_projection_max?: number;
    pricing_tiers: PricingTier[];
    status: ProductStatus;
    created_at: string;
    updated_at: string;
}

// =====================================================
// CONTENT SEQUENCE TYPES
// =====================================================

export type SequenceType = 'launch' | 'teaser' | 'evergreen' | 'validation' | 'upsell' | 'testimonial';
export type SequenceStatus = 'draft' | 'scheduled' | 'active' | 'completed' | 'paused';
export type ContentPlatform = 'instagram' | 'youtube' | 'tiktok' | 'twitter' | 'facebook';

export interface ContentItem {
    id: string;
    day: number;
    title: string;
    contentType: 'post' | 'story' | 'reel' | 'video' | 'carousel';
    platform: ContentPlatform[];

    // Content
    caption: string;
    hashtags: string[];
    visualDescription?: string;
    imageUrl?: string;

    // Timing
    scheduledTime: string; // "6:00 PM", "7:30 AM", etc.
    bestPostingTime?: string;

    // Strategy
    strategyNote: string; // "Teaser", "Value demonstration", etc.
    callToAction?: string;

    // Predictions
    predictedEngagement?: number;
    predictedReach?: number;
}

export interface StrategyPhase {
    days: string; // "1-3", "4-7", etc.
    focus: string; // "Teaser & curiosity building"
    tactics: string[];
}

export interface ContentSequence {
    id: string;
    product_id: string;
    influencer_id: string;
    sequence_type: SequenceType;
    duration_days: number;
    content_items: ContentItem[];
    strategy_overview: {
        phases: StrategyPhase[];
        overallGoal: string;
    };
    predicted_reach_min?: number;
    predicted_reach_max?: number;
    predicted_engagement_rate?: number;
    predicted_conversion_rate?: number;
    status: SequenceStatus;
    created_at: string;
    updated_at: string;
}

// =====================================================
// PROPOSAL TYPES
// =====================================================

export type ProposalStatus = 'draft' | 'sent' | 'opened' | 'negotiating' | 'accepted' | 'rejected' | 'expired';

export interface ProposalAttachment {
    name: string;
    url: string;
    type: 'pdf' | 'image' | 'document';
    size?: number;
}

export interface PartnershipProposal {
    id: string;
    influencer_id: string;
    product_id: string;
    content_sequence_id?: string;
    subject_line: string;
    email_body: string;
    attachments: ProposalAttachment[];
    revenue_split_creator: number;
    revenue_split_platform: number;
    upfront_payment: number;
    contract_length: string;
    exclusivity: boolean;
    status: ProposalStatus;
    sent_at?: string;
    opened_at?: string;
    responded_at?: string;
    created_at: string;
    updated_at: string;
}

// =====================================================
// NEGOTIATION TYPES
// =====================================================

export type SenderType = 'platform' | 'creator';

export interface UpdatedTerms {
    revenue_split_creator?: number;
    revenue_split_platform?: number;
    upfront_payment?: number;
    contract_length?: string;
    exclusivity?: boolean;
    customTerms?: string;
}

export interface NegotiationMessage {
    id: string;
    proposal_id: string;
    sender_type: SenderType;
    sender_id?: string;
    message: string;
    attachments: ProposalAttachment[];
    updated_terms?: UpdatedTerms;
    is_counter_offer: boolean;
    created_at: string;
}

// =====================================================
// CONTRACT TYPES
// =====================================================

export type ContractStatus = 'pending' | 'active' | 'completed' | 'terminated';

export interface PartnershipContract {
    id: string;
    proposal_id: string;
    product_id: string;
    influencer_id: string;
    revenue_split_creator: number;
    revenue_split_platform: number;
    upfront_payment: number;
    contract_terms?: string;
    platform_signed_at?: string;
    creator_signed_at?: string;
    platform_signature?: string;
    creator_signature?: string;
    total_revenue: number;
    creator_earnings: number;
    platform_earnings: number;
    last_payout_at?: string;
    status: ContractStatus;
    created_at: string;
    updated_at: string;
}

// =====================================================
// PERFORMANCE METRICS TYPES
// =====================================================

export interface CampaignPerformanceMetric {
    id: string;
    contract_id: string;
    content_sequence_id: string;
    date: string;
    day_number?: number;
    reach: number;
    impressions: number;
    engagement_count: number;
    engagement_rate?: number;
    clicks: number;
    conversions: number;
    conversion_rate?: number;
    revenue: number;
    content_item_id?: string;
    platform?: ContentPlatform;
    created_at: string;
}

// =====================================================
// AI SERVICE TYPES
// =====================================================

export interface ProductGenerationRequest {
    influencerId: string;
    influencerData: {
        username: string;
        platform: string;
        followers: number;
        engagement_rate: number;
        niche: string;
        bio?: string;
        recent_posts?: any[];
    };
    numberOfIdeas?: number; // Default: 3
}

export interface ProductGenerationResponse {
    products: Array<{
        product_name: string;
        product_type: ProductType;
        product_description: string;
        product_outline: ProductOutline;
        audience_analysis: AudienceAnalysis;
        confidence_score: number;
        revenue_projection_min: number;
        revenue_projection_max: number;
        pricing_tiers: PricingTier[];
    }>;
    generatedAt: string;
}

export interface ContentGenerationRequest {
    productId: string;
    product: CreatorProduct;
    influencerData: {
        username: string;
        voice_profile?: any; // From existing voice analysis
        platform: string;
        followers: number;
    };
    sequenceType: SequenceType;
    durationDays: number;
}

export interface ContentGenerationResponse {
    content_items: ContentItem[];
    strategy_overview: {
        phases: StrategyPhase[];
        overallGoal: string;
    };
    predicted_reach_min: number;
    predicted_reach_max: number;
    predicted_engagement_rate: number;
    predicted_conversion_rate: number;
    generatedAt: string;
}

// =====================================================
// DASHBOARD TYPES
// =====================================================

export interface MarketingEngineStats {
    totalProducts: number;
    activeContracts: number;
    totalRevenue: number;
    platformEarnings: number;
    averageConversionRate: number;
    activeSequences: number;
}

export interface RecentProject {
    id: string;
    creator: {
        id: string;
        username: string;
        avatar_url?: string;
    };
    product: {
        id: string;
        name: string;
        type: ProductType;
    };
    status: 'draft' | 'proposed' | 'active' | 'launched';
    contentReady: boolean;
    launchDate?: string;
    revenue?: number;
}

// =====================================================
// API RESPONSE TYPES
// =====================================================

export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: {
        message: string;
        code?: string;
    };
}

export interface PaginatedResponse<T> {
    data: T[];
    pagination: {
        page: number;
        pageSize: number;
        totalCount: number;
        totalPages: number;
    };
}
