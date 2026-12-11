import { NextRequest, NextResponse } from "next/server";
import {
  createDeliveryMission,
  type DeliveryMissionInput,
  type DeliveryVehicle,
} from "../../../../lib/delivery-planner";

export const runtime = "nodejs";

function isStop(value: unknown): value is { id: string; name: string; instruction?: string } {
  if (!value || typeof value !== "object") return false;
  const stop = value as Record<string, unknown>;
  return typeof stop.id === "string" &&
    typeof stop.name === "string" &&
    (stop.instruction === undefined || typeof stop.instruction === "string");
}

function isVehicle(value: unknown): value is DeliveryVehicle {
  if (!value || typeof value !== "object") return false;
  const vehicle = value as Record<string, unknown>;
  const categories = ["sedan", "suv", "van", "truck", "other"];
  return typeof vehicle.id === "string" &&
    typeof vehicle.name === "string" &&
    categories.includes(String(vehicle.category)) &&
    typeof vehicle.enabled === "boolean";
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as Record<string, unknown>;
    const mission = body.mission as Record<string, unknown> | undefined;
    const vehicles = body.vehicles;

    if (!mission || !Array.isArray(vehicles) || !vehicles.every(isVehicle)) {
      return NextResponse.json(
        { error: "Provide a mission object and a valid vehicle catalog array." },
        { status: 400 }
      );
    }

    if (
      typeof mission.title !== "string" ||
      !isStop(mission.pickup) ||
      !Array.isArray(mission.stops) ||
      !mission.stops.every(isStop) ||
      typeof mission.vehicleId !== "string" ||
      typeof mission.reward !== "number" ||
      (mission.timeLimitMinutes !== undefined && typeof mission.timeLimitMinutes !== "number")
    ) {
      return NextResponse.json({ error: "Mission fields are invalid." }, { status: 400 });
    }

    const result = createDeliveryMission(
      mission as unknown as DeliveryMissionInput,
      vehicles
    );

    if (!result.ok) {
      return NextResponse.json({ error: "Mission validation failed.", details: result.errors }, { status: 422 });
    }

    return NextResponse.json({ ok: true, plan: result.plan });
  } catch {
    return NextResponse.json(
      { error: "Could not create the delivery plan. Check that the request is valid JSON." },
      { status: 400 }
    );
  }
}
