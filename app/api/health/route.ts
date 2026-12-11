import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(
    {
      ok: true,
      aiConfigured: true,
      engine: "local-rules",
      version: "0.1.0",
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
