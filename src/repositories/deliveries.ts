import { jsCreate, jsGet, jsList, jsPatch, jsRemove } from "@/lib/jsonServer";
import type { Delivery, DeliveryRecord, DeliveryStatus, TripRecord } from "@/lib/types";

export type DeliveryInput = {
  trip_id: number;
  cargo_description: string;
  weight_kg: number;
  recipient: string;
  address: string;
};

async function enrich(records: DeliveryRecord[]): Promise<Delivery[]> {
  if (records.length === 0) return [];
  const trips = await jsList<TripRecord>("trips");
  return records.map((d) => {
    const trip = trips.find((t) => t.id === d.trip_id);
    return { ...d, trip_route: trip ? `${trip.origin} → ${trip.destination}` : "—" };
  });
}

export async function listDeliveries(filter: { driverId?: number | null; tripId?: number } = {}) {
  if (filter.tripId) {
    return enrich(await jsList<DeliveryRecord>("deliveries", { trip_id: filter.tripId, _sort: "id" }));
  }
  const records = await jsList<DeliveryRecord>("deliveries", { _sort: "id", _order: "desc" });
  if (filter.driverId) {
    const trips = await jsList<TripRecord>("trips", { driver_id: filter.driverId });
    const ids = new Set(trips.map((t) => t.id));
    return enrich(records.filter((d) => ids.has(d.trip_id)));
  }
  return enrich(records);
}

export async function getDelivery(id: number) {
  const record = await jsGet<DeliveryRecord>("deliveries", id);
  if (!record) return undefined;
  return (await enrich([record]))[0];
}

export async function createDelivery(input: DeliveryInput) {
  const record = await jsCreate<DeliveryRecord>("deliveries", {
    ...input,
    status: "pending",
    delivered_at: null,
  });
  return (await enrich([record]))[0];
}

export async function updateDelivery(id: number, input: Omit<DeliveryInput, "trip_id">) {
  const record = await jsPatch<DeliveryRecord>("deliveries", id, input);
  if (!record) return undefined;
  return (await enrich([record]))[0];
}

export async function setDeliveryStatus(id: number, status: DeliveryStatus, deliveredAt: string | null) {
  await jsPatch("deliveries", id, { status, delivered_at: deliveredAt });
}

export async function setTripDeliveriesStatus(tripId: number, from: DeliveryStatus, to: DeliveryStatus) {
  const records = await jsList<DeliveryRecord>("deliveries", { trip_id: tripId, status: from });
  await Promise.all(records.map((d) => jsPatch("deliveries", d.id, { status: to })));
}

export function deleteDelivery(id: number) {
  return jsRemove("deliveries", id);
}

export async function totalWeight(tripId: number) {
  const records = await jsList<DeliveryRecord>("deliveries", { trip_id: tripId });
  return records.reduce((sum, d) => sum + d.weight_kg, 0);
}

export async function countOpenDeliveries(tripId: number) {
  const records = await jsList<DeliveryRecord>("deliveries", { trip_id: tripId });
  return records.filter((d) => d.status === "pending" || d.status === "in_transit").length;
}
