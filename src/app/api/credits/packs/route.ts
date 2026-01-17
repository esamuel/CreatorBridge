import { CREDIT_PACKS } from "@/lib/credits/packs";
import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({ packs: CREDIT_PACKS });
}

