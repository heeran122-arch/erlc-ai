import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(
    { ok: true, aiConfigured: Boolean(process.env.AI_API_KEY) },
    { headers: { "Cache-Control": "no-store" } }
  );
}
