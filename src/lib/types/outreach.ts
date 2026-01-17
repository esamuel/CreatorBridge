// Outreach & Relationship Management Types

export interface EmailTemplate {
    id: string;
    workspace_id: string;
    name: string;
    subject: string;
    body: string;
    variables: string[]; // e.g. ["influencer_name", "brand_name"]
    is_default: boolean;
    category: 'outreach' | 'follow_up' | 'content_request' | 'payment';
    created_by: string | null;
    created_at: string;
    updated_at: string;
}

export interface OutreachCampaign {
    id: string;
    workspace_id: string;
    name: string;
    description: string | null;
    email_template_id: string | null;

    // Stats
    total_sent: number;
    total_delivered: number;
    total_opened: number;
    total_replied: number;
    total_bounced: number;

    status: 'draft' | 'active' | 'paused' | 'completed';

    created_by: string | null;
    created_at: string;
    updated_at: string;
}

export interface OutreachEmail {
    id: string;
    workspace_id: string;
    campaign_id: string | null;
    influencer_id: string;
    list_id: string | null;

    // Email details
    to_email: string;
    subject: string;
    body: string;

    // Status tracking
    status: 'draft' | 'scheduled' | 'sent' | 'delivered' | 'opened' | 'clicked' | 'replied' | 'bounced' | 'failed';
    scheduled_at: string | null;
    sent_at: string | null;
    delivered_at: string | null;
    opened_at: string | null;
    clicked_at: string | null;
    replied_at: string | null;
    bounced_at: string | null;

    // Follow-up tracking
    is_follow_up: boolean;
    parent_email_id: string | null;
    follow_up_sequence_number: number;

    // Metadata
    provider_message_id: string | null;
    error_message: string | null;
    open_count: number;
    click_count: number;

    created_by: string | null;
    created_at: string;
    updated_at: string;
}

export interface FollowUpRule {
    id: string;
    workspace_id: string;
    campaign_id: string | null;

    name: string;
    sequence_number: number;
    delay_days: number;
    email_template_id: string | null;

    // Conditions
    only_if_not_opened: boolean;
    only_if_not_replied: boolean;
    only_if_not_clicked: boolean;

    is_active: boolean;
    created_at: string;
    updated_at: string;
}

export interface InfluencerRelationship {
    id: string;
    workspace_id: string;
    influencer_id: string;

    // Contact details
    primary_email: string | null;
    secondary_email: string | null;
    phone: string | null;
    whatsapp: string | null;
    instagram_dm: string | null;
    other_contacts: Record<string, string>;

    // Custom fields
    custom_fields: Record<string, any>;

    // Campaign-specific data
    coupon_codes: CouponCode[];

    // Relationship stage
    stage: 'prospect' | 'contacted' | 'negotiating' | 'active' | 'completed' | 'declined' | 'paused';

    // Notes
    notes: string | null;

    // Ratings
    performance_rating: number | null; // 1-5
    communication_rating: number | null; // 1-5

    created_at: string;
    updated_at: string;
}

export interface CouponCode {
    campaign_id: string;
    code: string;
    expires_at: string | null;
    usage_count?: number;
    usage_limit?: number;
}

export interface InfluencerActivity {
    id: string;
    workspace_id: string;
    influencer_id: string;
    campaign_id: string | null;

    activity_type:
    | 'email_sent'
    | 'email_opened'
    | 'email_replied'
    | 'call'
    | 'meeting'
    | 'content_approved'
    | 'payment_sent'
    | 'note_added'
    | 'status_changed'
    | 'added_to_list'
    | 'removed_from_list';

    title: string;
    description: string | null;
    metadata: Record<string, any>;

    created_by: string | null;
    created_at: string;
}

export interface CustomFieldCategory {
    id: string;
    workspace_id: string;
    name: string;
    description: string | null;
    fields: CustomField[];
    created_at: string;
    updated_at: string;
}

export interface CustomField {
    key: string;
    label: string;
    type: 'text' | 'textarea' | 'number' | 'email' | 'phone' | 'url' | 'date' | 'select' | 'checkbox';
    required: boolean;
    options?: string[]; // for select type
    placeholder?: string;
    default_value?: any;
}

export interface CalendarEvent {
    id: string;
    workspace_id: string;
    influencer_id: string | null;
    campaign_id: string | null;
    outreach_email_id: string | null;

    title: string;
    description: string | null;
    event_type: 'follow_up' | 'content_deadline' | 'call' | 'meeting' | 'payment_due' | 'review' | 'other';

    start_time: string;
    end_time: string | null;
    all_day: boolean;

    // Reminders
    reminder_enabled: boolean;
    reminder_minutes_before: number;
    reminder_sent: boolean;

    // Status
    status: 'scheduled' | 'completed' | 'cancelled' | 'rescheduled';
    completed_at: string | null;

    // Auto-created events
    is_auto_created: boolean;
    auto_send_email: boolean;

    created_by: string | null;
    created_at: string;
    updated_at: string;
}

export interface ContentBrief {
    id: string;
    workspace_id: string;
    campaign_id: string | null;
    influencer_id: string;

    title: string;
    description: string | null;
    content_type: 'post' | 'story' | 'reel' | 'video' | 'blog' | 'ugc' | null;

    // Requirements
    requirements: {
        hashtags?: string[];
        mentions?: string[];
        dos?: string[];
        donts?: string[];
        [key: string]: any;
    };

    // Deliverables
    deliverables: Deliverable[];

    // Deadlines
    draft_due_date: string | null;
    final_due_date: string | null;
    publish_date: string | null;

    // Status
    status: 'pending' | 'draft_submitted' | 'revisions_requested' | 'approved' | 'published';

    // Files/Links
    attachments: Attachment[];

    created_by: string | null;
    created_at: string;
    updated_at: string;
}

export interface Deliverable {
    type: string;
    quantity: number;
    due_date: string | null;
    completed?: boolean;
}

export interface Attachment {
    name: string;
    url: string;
    size?: number;
    type?: string;
}

// Extended types with relations
export interface OutreachEmailWithInfluencer extends OutreachEmail {
    influencer?: {
        id: string;
        username: string;
        full_name: string | null;
        avatar_url: string | null;
        followers: number;
        engagement_rate: number;
    };
}

export interface CalendarEventWithRelations extends CalendarEvent {
    influencer?: {
        id: string;
        username: string;
        full_name: string | null;
        avatar_url: string | null;
    };
    campaign?: {
        id: string;
        name: string;
    };
}

export interface InfluencerActivityWithUser extends InfluencerActivity {
    created_by_user?: {
        id: string;
        email: string;
    };
}

// Constants
export const EMAIL_STATUSES = [
    { value: 'draft', label: 'Draft', color: 'bg-zinc-100 text-zinc-700' },
    { value: 'scheduled', label: 'Scheduled', color: 'bg-blue-100 text-blue-700' },
    { value: 'sent', label: 'Sent', color: 'bg-indigo-100 text-indigo-700' },
    { value: 'delivered', label: 'Delivered', color: 'bg-purple-100 text-purple-700' },
    { value: 'opened', label: 'Opened', color: 'bg-cyan-100 text-cyan-700' },
    { value: 'clicked', label: 'Clicked', color: 'bg-teal-100 text-teal-700' },
    { value: 'replied', label: 'Replied', color: 'bg-emerald-100 text-emerald-700' },
    { value: 'bounced', label: 'Bounced', color: 'bg-orange-100 text-orange-700' },
    { value: 'failed', label: 'Failed', color: 'bg-red-100 text-red-700' },
] as const;

export const RELATIONSHIP_STAGES = [
    { value: 'prospect', label: 'Prospect', color: 'bg-zinc-100 text-zinc-700' },
    { value: 'contacted', label: 'Contacted', color: 'bg-blue-100 text-blue-700' },
    { value: 'negotiating', label: 'Negotiating', color: 'bg-yellow-100 text-yellow-700' },
    { value: 'active', label: 'Active', color: 'bg-emerald-100 text-emerald-700' },
    { value: 'completed', label: 'Completed', color: 'bg-green-100 text-green-700' },
    { value: 'declined', label: 'Declined', color: 'bg-red-100 text-red-700' },
    { value: 'paused', label: 'Paused', color: 'bg-orange-100 text-orange-700' },
] as const;

export const CAMPAIGN_STATUSES = [
    { value: 'draft', label: 'Draft', color: 'bg-zinc-100 text-zinc-700' },
    { value: 'active', label: 'Active', color: 'bg-emerald-100 text-emerald-700' },
    { value: 'paused', label: 'Paused', color: 'bg-yellow-100 text-yellow-700' },
    { value: 'completed', label: 'Completed', color: 'bg-blue-100 text-blue-700' },
] as const;

export const EVENT_TYPES = [
    { value: 'follow_up', label: 'Follow-up', icon: '✉️', color: 'bg-blue-100 text-blue-700' },
    { value: 'content_deadline', label: 'Content Deadline', icon: '📅', color: 'bg-purple-100 text-purple-700' },
    { value: 'call', label: 'Call', icon: '📞', color: 'bg-green-100 text-green-700' },
    { value: 'meeting', label: 'Meeting', icon: '🤝', color: 'bg-indigo-100 text-indigo-700' },
    { value: 'payment_due', label: 'Payment Due', icon: '💰', color: 'bg-yellow-100 text-yellow-700' },
    { value: 'review', label: 'Review', icon: '⭐', color: 'bg-pink-100 text-pink-700' },
    { value: 'other', label: 'Other', icon: '📌', color: 'bg-zinc-100 text-zinc-700' },
] as const;

export const CONTENT_BRIEF_STATUSES = [
    { value: 'pending', label: 'Pending', color: 'bg-zinc-100 text-zinc-700' },
    { value: 'draft_submitted', label: 'Draft Submitted', color: 'bg-blue-100 text-blue-700' },
    { value: 'revisions_requested', label: 'Revisions Requested', color: 'bg-yellow-100 text-yellow-700' },
    { value: 'approved', label: 'Approved', color: 'bg-emerald-100 text-emerald-700' },
    { value: 'published', label: 'Published', color: 'bg-green-100 text-green-700' },
] as const;

export const ACTIVITY_TYPE_LABELS: Record<InfluencerActivity['activity_type'], { label: string; icon: string }> = {
    email_sent: { label: 'Email Sent', icon: '✉️' },
    email_opened: { label: 'Email Opened', icon: '👀' },
    email_replied: { label: 'Email Replied', icon: '💬' },
    call: { label: 'Call', icon: '📞' },
    meeting: { label: 'Meeting', icon: '🤝' },
    content_approved: { label: 'Content Approved', icon: '✅' },
    payment_sent: { label: 'Payment Sent', icon: '💰' },
    note_added: { label: 'Note Added', icon: '📝' },
    status_changed: { label: 'Status Changed', icon: '🔄' },
    added_to_list: { label: 'Added to List', icon: '➕' },
    removed_from_list: { label: 'Removed from List', icon: '➖' },
};
