import { AppError } from "@/lib/http";
import type { Session } from "@/lib/session";
import { tripTransitions } from "@/lib/labels";
import type { Trip, TripStatus } from "@/lib/types";
import {
  countOpenDeliveries,
  deleteDelivery,
  listDeliveries,
  setTripDeliveriesStatus,
  totalWeight,
} from "@/repositories/deliveries";
import { addEvent, deleteTripEvents } from "@/repositories/events";
import { getDriver } from "@/repositories/drivers";
import { deleteTrip, getTrip, hasOverlap, setTripAssignment, setTripStatus } from "@/repositories/trips";
import { getVehicle, setVehicleStatus } from "@/repositories/vehicles";

export async function loadTrip(id: number) {
  const trip = await getTrip(id);
  if (!trip) throw new AppError(404, "Рейс не знайдено");
  return trip;
}

export function assertTripAccess(trip: Trip, session: Session) {
  if (session.role === "dispatcher") return;
  if (!session.driverId || trip.driver_id !== session.driverId) {
    throw new AppError(403, "Це не ваш рейс");
  }
}

export function assertEditable(trip: Trip) {
  if (trip.status !== "planned") throw new AppError(409, "Рейс уже розпочато або закрито");
}

export async function assignResources(tripId: number, vehicleId: number, driverId: number) {
  const trip = await loadTrip(tripId);
  assertEditable(trip);
  const vehicle = await getVehicle(vehicleId);
  if (!vehicle) throw new AppError(404, "Транспорт не знайдено");
  const driver = await getDriver(driverId);
  if (!driver) throw new AppError(404, "Водія не знайдено");
  if (!driver.active) throw new AppError(409, "Водій неактивний");
  if (vehicle.status === "maintenance") throw new AppError(409, "Транспорт на обслуговуванні");
  const weight = await totalWeight(tripId);
  if (weight > vehicle.capacity_kg) {
    throw new AppError(409, `Вантаж ${weight} кг перевищує вантажопідйомність ${vehicle.capacity_kg} кг`);
  }
  if (await hasOverlap("vehicle_id", vehicleId, trip.depart_at, trip.arrive_at, tripId)) {
    throw new AppError(409, "Транспорт зайнятий в цей час");
  }
  if (await hasOverlap("driver_id", driverId, trip.depart_at, trip.arrive_at, tripId)) {
    throw new AppError(409, "Водій зайнятий в цей час");
  }
  await setTripAssignment(tripId, vehicleId, driverId);
  await addEvent(tripId, "assigned", `${vehicle.plate}, ${driver.full_name}`);
  return loadTrip(tripId);
}

export async function changeTripStatus(tripId: number, next: TripStatus, session: Session) {
  const trip = await loadTrip(tripId);
  assertTripAccess(trip, session);
  if (!tripTransitions[trip.status].includes(next)) {
    throw new AppError(409, "Недопустимий перехід статусу");
  }
  if (next === "cancelled" && session.role !== "dispatcher") {
    throw new AppError(403, "Скасувати рейс може лише диспетчер");
  }
  if (next === "in_transit") {
    if (!trip.vehicle_id || !trip.driver_id) throw new AppError(409, "Спочатку призначте транспорт і водія");
    if (trip.deliveries_count === 0) throw new AppError(409, "У рейсі немає доставок");
    await setTripDeliveriesStatus(tripId, "pending", "in_transit");
    await setVehicleStatus(trip.vehicle_id, "in_use");
  }
  if (next === "completed" && (await countOpenDeliveries(tripId)) > 0) {
    throw new AppError(409, "Є незавершені доставки");
  }
  if ((next === "completed" || next === "cancelled") && trip.vehicle_id) {
    const vehicle = await getVehicle(trip.vehicle_id);
    if (vehicle && vehicle.status === "in_use") await setVehicleStatus(vehicle.id, "available");
  }
  await setTripStatus(tripId, next);
  await addEvent(tripId, next === "in_transit" ? "started" : next);
  return loadTrip(tripId);
}

export async function removeTrip(id: number) {
  const trip = await loadTrip(id);
  if (trip.status === "in_transit") throw new AppError(409, "Рейс у дорозі");
  const deliveries = await listDeliveries({ tripId: id });
  await Promise.all(deliveries.map((d) => deleteDelivery(d.id)));
  await deleteTripEvents(id);
  await deleteTrip(id);
}
