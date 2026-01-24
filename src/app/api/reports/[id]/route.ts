import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { generateRealReport, generateReportPreview } from "@/lib/reports/real-data";
// import { generateMockReport, generateReportPreview } from "@/lib/reports/mock-data"; 

type RouteContext = { params: Promise<{ id: string }> };

// GET /api/reports/[id] - Get full report or preview for an influencer
export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const { id: influencerId } = await context.params;
    const { searchParams } = new URL(request.url);
    const preview = searchParams.get("preview") === "true";

    const supabase = createSupabaseAdminClient();

    // Fetch the influencer
    const { data: influencer, error } = await supabase
      .from("influencers")
      .select("*")
      .eq("id", influencerId)
      .single();

    if (error || !influencer) {
      return NextResponse.json({ error: "Influencer not found" }, { status: 404 });
    }

    // Generate report data (REAL DATA ONLY)
    if (preview) {
      const reportPreview = generateReportPreview(influencer);
      return NextResponse.json({ data: reportPreview });
    }

    // Pass raw_data if it exists (it might be in 'raw' column or 'metadata')
    // Assuming 'raw_data' column based on typical patterns, or just pass influencer and let helper check
    const report = generateRealReport(influencer, (influencer as any).raw_data);
    return NextResponse.json({ data: report });
  } catch (err) {
    console.error("Report API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
