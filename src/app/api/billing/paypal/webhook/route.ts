import { NextResponse, type NextRequest } from "next/server";

// Phase 1 stub:
// - We'll verify webhook signatures later using PAYPAL_WEBHOOK_ID + PayPal SDK.
// - For now we just accept events so you can wire end-to-end flows locally.
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);

  // TODO (Phase 2): verify webhook signature + map completed purchase to a ledger credit.
  return NextResponse.json({ ok: true, received: body }, { status: 200 });
}

