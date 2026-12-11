export type DeliveryVehicle = {
  id: string;
  name: string;
  category: "sedan" | "suv" | "van" | "truck" | "other";
  enabled: boolean;
  imageUrl?: string;
  imageSource?: string;
  imagePermission?: "owned" | "licensed" | "pending";
};

export type DeliveryStop = {
  id: string;
  name: string;
  instruction?: string;
};

export type DeliveryMissionInput = {
  title: string;
  pickup: DeliveryStop;
  stops: DeliveryStop[];
  vehicleId: string;
  reward: number;
  timeLimitMinutes?: number;
};

export type DeliveryMissionPlan = DeliveryMissionInput & {
  vehicle: Pick<DeliveryVehicle, "id" | "name" | "category">;
  totalStops: number;
  completionRule: string;
};

export type DeliveryPlanResult =
  | { ok: true; plan: DeliveryMissionPlan }
  | { ok: false; errors: string[] };

export function createDeliveryMission(
  input: DeliveryMissionInput,
  vehicles: DeliveryVehicle[]
): DeliveryPlanResult {
  const errors: string[] = [];
  const title = input.title.trim();
  const pickupName = input.pickup.name.trim();
  const stops = input.stops.filter((stop) => stop.name.trim().length > 0);
  const vehicle = vehicles.find((item) => item.id === input.vehicleId);

  if (!title) errors.push("Mission title is required.");
  if (!pickupName) errors.push("Pickup location is required.");
  if (stops.length === 0) errors.push("Add at least one delivery destination.");
  if (stops.length > 20) errors.push("A mission can have at most 20 destinations.");
  if (!Number.isInteger(input.reward) || input.reward < 0 || input.reward > 100000) {
    errors.push("Reward must be a whole number from 0 to 100,000.");
  }
  if (
    input.timeLimitMinutes !== undefined &&
    (!Number.isInteger(input.timeLimitMinutes) ||
      input.timeLimitMinutes < 1 ||
      input.timeLimitMinutes > 240)
  ) {
    errors.push("Time limit must be between 1 and 240 minutes.");
  }
  if (!vehicle) errors.push("Selected vehicle does not exist in the catalog.");
  else if (!vehicle.enabled) errors.push("Selected vehicle is not enabled for deliveries.");

  if (errors.length || !vehicle) return { ok: false, errors };

  return {
    ok: true,
    plan: {
      ...input,
      title,
      pickup: { ...input.pickup, name: pickupName },
      stops,
      vehicle: { id: vehicle.id, name: vehicle.name, category: vehicle.category },
      totalStops: stops.length,
      completionRule: "Complete the pickup and visit every delivery destination in the listed order."
    }
  };
}
