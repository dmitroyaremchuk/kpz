import { jsCreate, jsList, jsRemove } from "@/lib/jsonServer";
import type { TripEvent } from "@/lib/types";

export async function addEvent(tripId: number, type: string, note = "", deliveryId: number | null = null) {
  await jsCreate("trip_events", {
    trip_id: tripId,
    delivery_id: deliveryId,
    type,
    note,
    created_at: new Date().toISOString(),
  });
}

export function listEvents(tripId: number) {
  return jsList<TripEvent>("trip_events", { trip_id: tripId, _sort: "id", _order: "desc" });
}

export async function listRecentEvents(limit: number, driverId?: number | null) {
  const events = await jsList<TripEvent>("trip_events", { _sort: "id", _order: "desc" });
  if (!driverId) return events.slice(0, limit);
  const trips = await jsList<{ id: number }>("trips", { driver_id: driverId });
  const ids = new Set(trips.map((t) => t.id));
  return events.filter((e) => ids.has(e.trip_id)).slice(0, limit);
}

export async function deleteTripEvents(tripId: number) {
  const events = await jsList<TripEvent>("trip_events", { trip_id: tripId });
  await Promise.all(events.map((e) => jsRemove("trip_events", e.id)));
}
