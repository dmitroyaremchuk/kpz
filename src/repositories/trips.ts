import { jsCreate, jsGet, jsList, jsPatch, jsRemove } from "@/lib/jsonServer";
import type { Delivery, Driver, Trip, TripRecord, TripStatus, Vehicle } from "@/lib/types";

export type TripInput = {
  origin: string;
  destination: string;
  depart_at: string;
  arrive_at: string;
};

async function enrich(records: TripRecord[]): Promise<Trip[]> {
  if (records.length === 0) return [];
  const [vehicles, drivers, deliveries] = await Promise.all([
    jsList<Vehicle>("vehicles"),
    jsList<Driver>("drivers"),
    jsList<Delivery>("deliveries"),
  ]);
  return records.map((t) => {
    const own = deliveries.filter((d) => d.trip_id === t.id);
    return {
      ...t,
      vehicle_plate: vehicles.find((v) => v.id === t.vehicle_id)?.plate ?? null,
      driver_name: drivers.find((d) => d.id === t.driver_id)?.full_name ?? null,
      cargo_weight: own.reduce((sum, d) => sum + d.weight_kg, 0),
      deliveries_count: own.length,
    };
  });
}

export async function listTrips(filter: { driverId?: number | null } = {}) {
  const records = await jsList<TripRecord>("trips", {
    _sort: "depart_at",
    _order: "desc",
    ...(filter.driverId ? { driver_id: filter.driverId } : {}),
  });
  return enrich(records);
}

export async function getTrip(id: number) {
  const record = await jsGet<TripRecord>("trips", id);
  if (!record) return undefined;
  return (await enrich([record]))[0];
}

export async function createTrip(input: TripInput) {
  const record = await jsCreate<TripRecord>("trips", {
    ...input,
    vehicle_id: null,
    driver_id: null,
    status: "planned",
  });
  return (await enrich([record]))[0];
}

export async function updateTrip(id: number, input: TripInput) {
  const record = await jsPatch<TripRecord>("trips", id, input);
  if (!record) return undefined;
  return (await enrich([record]))[0];
}

export async function setTripAssignment(id: number, vehicleId: number | null, driverId: number | null) {
  await jsPatch("trips", id, { vehicle_id: vehicleId, driver_id: driverId });
}

export async function setTripStatus(id: number, status: TripStatus) {
  await jsPatch("trips", id, { status });
}

export function deleteTrip(id: number) {
  return jsRemove("trips", id);
}

export async function hasOverlap(
  column: "vehicle_id" | "driver_id",
  resourceId: number,
  departAt: string,
  arriveAt: string,
  excludeTripId: number,
) {
  const trips = await jsList<TripRecord>("trips", { [column]: resourceId });
  return trips.some(
    (t) =>
      t.id !== excludeTripId &&
      (t.status === "planned" || t.status === "in_transit") &&
      t.depart_at < arriveAt &&
      t.arrive_at > departAt,
  );
}

export async function countTripsByStatus() {
  const trips = await jsList<TripRecord>("trips");
  const counts = new Map<TripStatus, number>();
  for (const t of trips) counts.set(t.status, (counts.get(t.status) ?? 0) + 1);
  return [...counts].map(([status, n]) => ({ status, n }));
}

