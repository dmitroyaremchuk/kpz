import { deliveryStatusLabel, tripStatusLabel, vehicleStatusLabel } from "@/lib/labels";
import type { DeliveryStatus, TripStatus, VehicleStatus } from "@/lib/types";
import { Badge, type Tone } from "./Badge";

const tripTone: Record<TripStatus, Tone> = {
  planned: "neutral",
  in_transit: "info",
  completed: "success",
  cancelled: "danger",
};

const deliveryTone: Record<DeliveryStatus, Tone> = {
  pending: "neutral",
  in_transit: "info",
  delivered: "success",
  failed: "danger",
};

const vehicleTone: Record<VehicleStatus, Tone> = {
  available: "success",
  in_use: "info",
  maintenance: "warning",
};

export function TripBadge({ status }: { status: TripStatus }) {
  return <Badge tone={tripTone[status]}>{tripStatusLabel[status]}</Badge>;
}

export function DeliveryBadge({ status }: { status: DeliveryStatus }) {
  return <Badge tone={deliveryTone[status]}>{deliveryStatusLabel[status]}</Badge>;
}

export function VehicleBadge({ status }: { status: VehicleStatus }) {
  return <Badge tone={vehicleTone[status]}>{vehicleStatusLabel[status]}</Badge>;
}
