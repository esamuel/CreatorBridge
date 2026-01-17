import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/supabase/server';
import { CalendarEvent } from '@/lib/types/outreach';

// Get demo workspace (same pattern as other API routes)
async function getDemoWorkspaceId(supabase: ReturnType<typeof createSupabaseAdminClient>): Promise<string | null> {
    const { data: existing } = await supabase
        .from('workspaces')
        .select('id')
        .limit(1)
        .single();

    return existing?.id || null;
}

// GET /api/calendar - Get all calendar events for workspace
export async function GET(request: NextRequest) {
    try {
        const supabase = createSupabaseAdminClient();
        const { searchParams } = new URL(request.url);

        // Get query parameters
        const startDate = searchParams.get('start_date');
        const endDate = searchParams.get('end_date');
        const eventType = searchParams.get('event_type');
        const campaignId = searchParams.get('campaign_id');
        const influencerId = searchParams.get('influencer_id');
        const status = searchParams.get('status');

        // Get workspace
        const workspaceId = await getDemoWorkspaceId(supabase);
        if (!workspaceId) {
            return NextResponse.json({ data: [] });
        }

        // Build query
        let query = supabase
            .from('calendar_events')
            .select(`
        *,
        influencer:influencers(id, username, full_name, avatar_url, platform),
        campaign:outreach_campaigns(id, name)
      `)
            .eq('workspace_id', workspaceId)
            .order('start_time', { ascending: true });

        // Apply filters
        if (startDate) {
            query = query.gte('start_time', startDate);
        }
        if (endDate) {
            query = query.lte('start_time', endDate);
        }
        if (eventType) {
            query = query.eq('event_type', eventType);
        }
        if (campaignId) {
            query = query.eq('campaign_id', campaignId);
        }
        if (influencerId) {
            query = query.eq('influencer_id', influencerId);
        }
        if (status) {
            query = query.eq('status', status);
        }

        const { data: events, error: eventsError } = await query;

        if (eventsError) {
            console.error('Error fetching calendar events:', eventsError);
            return NextResponse.json({ error: 'Failed to fetch calendar events' }, { status: 500 });
        }

        return NextResponse.json({ data: events || [] });
    } catch (error) {
        console.error('Error in GET /api/calendar:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// POST /api/calendar - Create a new calendar event
export async function POST(request: NextRequest) {
    try {
        const supabase = createSupabaseAdminClient();
        const body = await request.json();

        // Get workspace
        const workspaceId = await getDemoWorkspaceId(supabase);
        if (!workspaceId) {
            return NextResponse.json({ error: 'No workspace found' }, { status: 400 });
        }

        // Validate required fields
        if (!body.title || !body.start_time || !body.event_type) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // Create event
        const { data: event, error: createError } = await supabase
            .from('calendar_events')
            .insert({
                workspace_id: workspaceId,
                title: body.title,
                description: body.description || null,
                event_type: body.event_type,
                start_time: body.start_time,
                end_time: body.end_time || null,
                all_day: body.all_day || false,
                influencer_id: body.influencer_id || null,
                campaign_id: body.campaign_id || null,
                outreach_email_id: body.outreach_email_id || null,
                reminder_enabled: body.reminder_enabled ?? true,
                reminder_minutes_before: body.reminder_minutes_before || 60,
                status: body.status || 'scheduled',
                is_auto_created: body.is_auto_created || false,
                auto_send_email: body.auto_send_email || false,
                created_by: null,
            })
            .select()
            .single();

        if (createError) {
            console.error('Error creating calendar event:', createError);
            return NextResponse.json({ error: 'Failed to create calendar event' }, { status: 500 });
        }

        return NextResponse.json({ data: event }, { status: 201 });
    } catch (error) {
        console.error('Error in POST /api/calendar:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
