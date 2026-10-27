import { AppError } from "@/lib/http";
import type { Session } from "@/lib/session";
import type { DeliveryStatus } from "@/lib/types";
import {
  createDelivery,
  deleteDelivery,
  getDelivery,
  listDeliveries,
  setDeliveryStatus,
  updateDelivery,
  type DeliveryInput,
} from "@/repositories/deliveries";
import { addEvent } from "@/repositories/events";
import { getVehicle } from "@/repositories/vehicles";
import { assertEditable, assertTripAccess, loadTrip } from "./trips";

export async function loadDelivery(id: number) {
  const delivery = await getDelivery(id);
  if (!delivery) throw new AppError(404, "Доставку не знайдено");
  return delivery;
}

async function assertDeliveryAddable(tripId: number) {
  assertEditable(await loadTrip(tripId));
}

async function assertCapacity(tripId: number, weight: number, excludeDeliveryId?: number) {
  const trip = await loadTrip(tripId);
  if (!trip.vehicle_id) return;
  const vehicle = await getVehicle(trip.vehicle_id);
  if (!vehicle) return;
  const current = (await listDeliveries({ tripId })).reduce(
    (sum, d) => (d.id === excludeDeliveryId ? sum : sum + d.weight_kg),
    0,
  );
  if (current + weight > vehicle.capacity_kg) {
    throw new AppError(409, `Перевищено вантажопідйомність транспорту (${vehicle.capacity_kg} кг)`);
  }
}

export async function addDelivery(input: DeliveryInput) {
  await assertDeliveryAddable(input.trip_id);
  await assertCapacity(input.trip_id, input.weight_kg);
  const delivery = await createDelivery(input);
  await addEvent(input.trip_id, "created", input.cargo_description, delivery.id);
  return delivery;
}

export async function editDelivery(id: number, input: Omit<DeliveryInput, "trip_id">) {
  const delivery = await loadDelivery(id);
  await assertDeliveryAddable(delivery.trip_id);
  await assertCapacity(delivery.trip_id, input.weight_kg, id);
  return (await updateDelivery(id, input))!;
}

export async function removeDelivery(id: number) {
  const delivery = await loadDelivery(id);
  await assertDeliveryAddable(delivery.trip_id);
  await deleteDelivery(id);
}

export async function markDelivery(
  id: number,
  status: Extract<DeliveryStatus, "delivered" | "failed">,
  note: string,
  session: Session,
) {
  const delivery = await loadDelivery(id);
  const trip = await loadTrip(delivery.trip_id);
  assertTripAccess(trip, session);
  if (trip.status !== "in_transit" || delivery.status !== "in_transit") {
    throw new AppError(409, "Доставка не перебуває в дорозі");
  }
  await setDeliveryStatus(id, status, status === "delivered" ? new Date().toISOString() : null);
  await addEvent(trip.id, status, note || delivery.recipient, id);
  return loadDelivery(id);
}
