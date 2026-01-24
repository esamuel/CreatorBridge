import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
    InfluencerAudit,
    ProfileSnapshot,
    BrandFitSafety,
    AudienceQuality,
    ReelsMetricsSummary,
    GrowthStability,
    PricingROI,
    CollaborationReadiness,
    TestPlan,
    AuditGrade,
    AuditDecision,
} from "@/lib/types/influencer";

// GET /api/influencers/[id]/audit
// Retrieve the latest audit for an influencer
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const supabase = await createSupabaseServerClient();
        const { id: influencerId } = await params;

        // Get current user's workspace
        const {
            data: { user },
        } = await supabase.auth.getUser();
        if (!user) {
            return NextResponse.json(
                { success: false, error: "Unauthorized" },
                { status: 401 }
            );
        }

        // Get user's workspace
        const { data: membership } = await supabase
            .from("workspace_members")
            .select("workspace_id")
            .eq("user_id", user.id)
            .single();

        if (!membership) {
            return NextResponse.json(
                { success: false, error: "No workspace found" },
                { status: 404 }
            );
        }

        // Fetch latest audit
        const { data: audit, error } = await supabase
            .from("influencer_audits")
            .select("*")
            .eq("influencer_id", influencerId)
            .eq("workspace_id", membership.workspace_id)
            .order("created_at", { ascending: false })
            .limit(1)
            .single();

        if (error && error.code !== "PGRST116") {
            // PGRST116 = no rows returned
            console.error("Error fetching audit:", error);
            return NextResponse.json(
                { success: false, error: error.message },
                { status: 500 }
            );
        }

        if (!audit) {
            return NextResponse.json({
                success: true,
                data: null,
            });
        }

        return NextResponse.json({
            success: true,
            data: audit,
        });
    } catch (error) {
        console.error("Error in GET /api/influencers/[id]/audit:", error);
        return NextResponse.json(
            { success: false, error: "Internal server error" },
            { status: 500 }
        );
    }
}

// POST /api/influencers/[id]/audit
// Create or update an audit for an influencer
export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const supabase = await createSupabaseServerClient();
        const { id: influencerId } = await params;
        const body = await request.json();

        // Get current user
        const {
            data: { user },
        } = await supabase.auth.getUser();
        if (!user) {
            return NextResponse.json(
                { success: false, error: "Unauthorized" },
                { status: 401 }
            );
        }

        // Get user's workspace
        const { data: membership } = await supabase
            .from("workspace_members")
            .select("workspace_id")
            .eq("user_id", user.id)
            .single();

        if (!membership) {
            return NextResponse.json(
                { success: false, error: "No workspace found" },
                { status: 404 }
            );
        }

        // Validate influencer exists
        const { data: influencer, error: influencerError } = await supabase
            .from("influencers")
            .select("id")
            .eq("id", influencerId)
            .single();

        if (influencerError || !influencer) {
            return NextResponse.json(
                { success: false, error: "Influencer not found" },
                { status: 404 }
            );
        }

        // Prepare audit data
        const auditData = {
            influencer_id: influencerId,
            workspace_id: membership.workspace_id,
            audited_by: user.id,
            profile_snapshot: body.profile_snapshot || {},
            brand_fit_safety: body.brand_fit_safety || {},
            audience_quality: body.audience_quality || {},
            reels_metrics_summary: body.reels_metrics_summary || {},
            growth_stability: body.growth_stability || {},
            risk_flags: body.risk_flags || [],
            pricing_roi: body.pricing_roi || {},
            collaboration_readiness: body.collaboration_readiness || {},
            overall_grade: body.overall_grade || null,
            go_no_go: body.go_no_go || null,
            decision_notes: body.decision_notes || "",
            test_plan: body.test_plan || null,
        };

        // Insert audit
        const { data: audit, error: insertError } = await supabase
            .from("influencer_audits")
            .insert(auditData)
            .select()
            .single();

        if (insertError) {
            console.error("Error creating audit:", insertError);
            return NextResponse.json(
                { success: false, error: insertError.message },
                { status: 500 }
            );
        }

        // Update influencer summary fields
        const updateData: any = {
            audit_last_updated: new Date().toISOString(),
        };

        if (body.overall_grade) {
            updateData.audit_overall_grade = body.overall_grade;
        }

        if (body.brand_fit_safety?.score !== undefined) {
            updateData.audit_brand_fit_score = body.brand_fit_safety.score;
        }

        if (body.brand_fit_safety?.safety_score !== undefined) {
            updateData.audit_safety_score = body.brand_fit_safety.safety_score;
        }

        if (body.audience_quality?.authenticity_score !== undefined) {
            updateData.audit_authenticity_score =
                body.audience_quality.authenticity_score;
        }

        if (body.growth_stability?.score !== undefined) {
            updateData.audit_growth_stability_score = body.growth_stability.score;
        }

        if (body.risk_flags && Array.isArray(body.risk_flags)) {
            updateData.audit_risk_flags = body.risk_flags;
        }

        if (body.audit_notes) {
            updateData.audit_notes = body.audit_notes;
        }

        if (body.collaboration_readiness?.score !== undefined) {
            updateData.collaboration_readiness_score =
                body.collaboration_readiness.score;
        }

        if (body.pricing_roi) {
            if (body.pricing_roi.proposed_rate !== undefined) {
                updateData.pricing_rate = body.pricing_roi.proposed_rate;
            }
            if (body.pricing_roi.currency) {
                updateData.pricing_currency = body.pricing_roi.currency;
            }
            if (body.pricing_roi.cpv !== undefined) {
                updateData.estimated_cpv = body.pricing_roi.cpv;
            }
            if (body.pricing_roi.cpm !== undefined) {
                updateData.estimated_cpm = body.pricing_roi.cpm;
            }
            if (body.pricing_roi.cpe !== undefined) {
                updateData.estimated_cpe = body.pricing_roi.cpe;
            }
        }

        // Update influencer
        const { error: updateError } = await supabase
            .from("influencers")
            .update(updateData)
            .eq("id", influencerId);

        if (updateError) {
            console.error("Error updating influencer summary:", updateError);
            // Don't fail the request, audit was created successfully
        }

        return NextResponse.json({
            success: true,
            data: audit,
        });
    } catch (error) {
        console.error("Error in POST /api/influencers/[id]/audit:", error);
        return NextResponse.json(
            { success: false, error: "Internal server error" },
            { status: 500 }
        );
    }
}

// PATCH /api/influencers/[id]/audit
// Update an existing audit
export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const supabase = await createSupabaseServerClient();
        const { id: influencerId } = await params;
        const body = await request.json();

        // Get current user
        const {
            data: { user },
        } = await supabase.auth.getUser();
        if (!user) {
            return NextResponse.json(
                { success: false, error: "Unauthorized" },
                { status: 401 }
            );
        }

        // Get user's workspace
        const { data: membership } = await supabase
            .from("workspace_members")
            .select("workspace_id")
            .eq("user_id", user.id)
            .single();

        if (!membership) {
            return NextResponse.json(
                { success: false, error: "No workspace found" },
                { status: 404 }
            );
        }

        // Get existing audit
        const { data: existingAudit, error: fetchError } = await supabase
            .from("influencer_audits")
            .select("*")
            .eq("influencer_id", influencerId)
            .eq("workspace_id", membership.workspace_id)
            .order("created_at", { ascending: false })
            .limit(1)
            .single();

        if (fetchError || !existingAudit) {
            return NextResponse.json(
                { success: false, error: "Audit not found" },
                { status: 404 }
            );
        }

        // Prepare update data (merge with existing)
        const updateData: any = {
            updated_at: new Date().toISOString(),
        };

        if (body.profile_snapshot) {
            updateData.profile_snapshot = {
                ...existingAudit.profile_snapshot,
                ...body.profile_snapshot,
            };
        }

        if (body.brand_fit_safety) {
            updateData.brand_fit_safety = {
                ...existingAudit.brand_fit_safety,
                ...body.brand_fit_safety,
            };
        }

        if (body.audience_quality) {
            updateData.audience_quality = {
                ...existingAudit.audience_quality,
                ...body.audience_quality,
            };
        }

        if (body.reels_metrics_summary) {
            updateData.reels_metrics_summary = {
                ...existingAudit.reels_metrics_summary,
                ...body.reels_metrics_summary,
            };
        }

        if (body.growth_stability) {
            updateData.growth_stability = {
                ...existingAudit.growth_stability,
                ...body.growth_stability,
            };
        }

        if (body.risk_flags) {
            updateData.risk_flags = body.risk_flags;
        }

        if (body.pricing_roi) {
            updateData.pricing_roi = {
                ...existingAudit.pricing_roi,
                ...body.pricing_roi,
            };
        }

        if (body.collaboration_readiness) {
            updateData.collaboration_readiness = {
                ...existingAudit.collaboration_readiness,
                ...body.collaboration_readiness,
            };
        }

        if (body.overall_grade) {
            updateData.overall_grade = body.overall_grade;
        }

        if (body.go_no_go) {
            updateData.go_no_go = body.go_no_go;
        }

        if (body.decision_notes !== undefined) {
            updateData.decision_notes = body.decision_notes;
        }

        if (body.test_plan) {
            updateData.test_plan = body.test_plan;
        }

        // Update audit
        const { data: updatedAudit, error: updateError } = await supabase
            .from("influencer_audits")
            .update(updateData)
            .eq("id", existingAudit.id)
            .select()
            .single();

        if (updateError) {
            console.error("Error updating audit:", updateError);
            return NextResponse.json(
                { success: false, error: updateError.message },
                { status: 500 }
            );
        }

        // Also update influencer summary fields (same as POST)
        const influencerUpdateData: any = {
            audit_last_updated: new Date().toISOString(),
        };

        if (body.overall_grade) {
            influencerUpdateData.audit_overall_grade = body.overall_grade;
        }

        await supabase
            .from("influencers")
            .update(influencerUpdateData)
            .eq("id", influencerId);

        return NextResponse.json({
            success: true,
            data: updatedAudit,
        });
    } catch (error) {
        console.error("Error in PATCH /api/influencers/[id]/audit:", error);
        return NextResponse.json(
            { success: false, error: "Internal server error" },
            { status: 500 }
        );
    }
}
