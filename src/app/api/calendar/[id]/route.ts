import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/supabase/server';

// GET /api/calendar/[id] - Get a specific calendar event
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const supabase = createSupabaseAdminClient();

        // Get event with relations
        const { data: event, error: eventError } = await supabase
            .from('calendar_events')
            .select(`
        *,
        influencer:influencers(id, username, full_name, avatar_url, platform),
        campaign:outreach_campaigns(id, name)
      `)
            .eq('id', id)
            .single();

        if (eventError || !event) {
            return NextResponse.json({ error: 'Event not found' }, { status: 404 });
        }

        return NextResponse.json({ data: event });
    } catch (error) {
        console.error('Error in GET /api/calendar/[id]:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// PATCH /api/calendar/[id] - Update a calendar event
export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const supabase = createSupabaseAdminClient();
        const body = await request.json();

        // Update event
        const { data: event, error: updateError } = await supabase
            .from('calendar_events')
            .update({
                title: body.title,
                description: body.description,
                event_type: body.event_type,
                start_time: body.start_time,
                end_time: body.end_time,
                all_day: body.all_day,
                influencer_id: body.influencer_id,
                campaign_id: body.campaign_id,
                reminder_enabled: body.reminder_enabled,
                reminder_minutes_before: body.reminder_minutes_before,
                status: body.status,
                completed_at: body.status === 'completed' ? new Date().toISOString() : null,
                updated_at: new Date().toISOString(),
            })
            .eq('id', id)
            .select()
            .single();

        if (updateError) {
            console.error('Error updating calendar event:', updateError);
            return NextResponse.json({ error: 'Failed to update calendar event' }, { status: 500 });
        }

        return NextResponse.json({ data: event });
    } catch (error) {
        console.error('Error in PATCH /api/calendar/[id]:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// DELETE /api/calendar/[id] - Delete a calendar event
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const supabase = createSupabaseAdminClient();

        // Delete event
        const { error: deleteError } = await supabase
            .from('calendar_events')
            .delete()
            .eq('id', id);

        if (deleteError) {
            console.error('Error deleting calendar event:', deleteError);
            return NextResponse.json({ error: 'Failed to delete calendar event' }, { status: 500 });
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error in DELETE /api/calendar/[id]:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
