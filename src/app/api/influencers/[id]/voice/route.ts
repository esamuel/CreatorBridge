/**
 * API Route: Analyze Influencer Voice
 * POST /api/influencers/[id]/voice
 */

import { NextRequest, NextResponse } from 'next/server';
import { analyzeInfluencerVoice, getSamplePosts } from '@/lib/content/voice-analyzer';

export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: influencerId } = await params;
        const body = await request.json();

        // Get sample posts from request or fetch mock data
        const samplePosts = body.samplePosts || await getSamplePosts(influencerId);

        if (!samplePosts || samplePosts.length === 0) {
            return NextResponse.json(
                { error: 'No sample posts provided' },
                { status: 400 }
            );
        }

        // Analyze voice
        const voiceProfile = await analyzeInfluencerVoice(influencerId, samplePosts);

        return NextResponse.json({
            success: true,
            voiceProfile
        });
    } catch (error) {
        console.error('Voice analysis error:', error);
        return NextResponse.json(
            { error: 'Failed to analyze voice', details: error instanceof Error ? error.message : 'Unknown error' },
            { status: 500 }
        );
    }
}

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { getServiceClient } = await import('@/lib/supabase/service-client');
        const supabase = getServiceClient();
        const { id: influencerId } = await params;

        // Get existing voice profile
        const { data: profile, error } = await supabase
            .from('influencer_voice_profiles')
            .select('*')
            .eq('influencer_id', influencerId)
            .single();

        if (error || !profile) {
            return NextResponse.json(
                { error: 'Voice profile not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            voiceProfile: {
                influencerId: profile.influencer_id,
                tone: profile.tone,
                vocabulary: profile.vocabulary,
                emojiUsage: profile.emoji_usage,
                styleNotes: profile.style_notes,
                samplePosts: profile.sample_posts,
                analyzedAt: profile.analyzed_at
            }
        });
    } catch (error) {
        console.error('Get voice profile error:', error);
        return NextResponse.json(
            { error: 'Failed to get voice profile' },
            { status: 500 }
        );
    }
}
