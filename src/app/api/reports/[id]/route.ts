import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { generateMockReport, generateReportPreview } from "@/lib/reports/mock-data";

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
    
    // Generate report data (mock for now)
    if (preview) {
      const reportPreview = generateReportPreview(influencer);
      return NextResponse.json({ data: reportPreview });
    }
    
    const report = generateMockReport(influencer);
    return NextResponse.json({ data: report });
  } catch (err) {
    console.error("Report API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
