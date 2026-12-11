import { NextRequest, NextResponse } from "next/server";
import { createLiveryPlan } from "../../../../lib/livery-studio";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = createLiveryPlan(body);

    if (!result.ok) {
      return NextResponse.json({ error: "The livery request needs changes.", details: result.errors }, { status: 422 });
    }

    return NextResponse.json({ plan: result.plan, engine: "ERLC Livery Planner v0.1" });
  } catch {
    return NextResponse.json({ error: "Send a valid JSON livery request." }, { status: 400 });
  }
}
