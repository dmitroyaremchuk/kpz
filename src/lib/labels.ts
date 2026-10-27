import type { DeliveryStatus, TripStatus, VehicleStatus } from "./types";

export const tripStatusLabel: Record<TripStatus, string> = {
  planned: "Заплановано",
  in_transit: "У дорозі",
  completed: "Завершено",
  cancelled: "Скасовано",
};

export const deliveryStatusLabel: Record<DeliveryStatus, string> = {
  pending: "Очікує",
  in_transit: "У дорозі",
  delivered: "Доставлено",
  failed: "Не доставлено",
};

export const vehicleStatusLabel: Record<VehicleStatus, string> = {
  available: "Вільний",
  in_use: "У рейсі",
  maintenance: "На обслуговуванні",
};

export const eventTypeLabel: Record<string, string> = {
  assigned: "Призначено ресурси",
  started: "Рейс розпочато",
  completed: "Рейс завершено",
  cancelled: "Рейс скасовано",
  delivered: "Доставлено",
  failed: "Не доставлено",
  created: "Рейс створено",
};

export const tripTransitions: Record<TripStatus, TripStatus[]> = {
  planned: ["in_transit", "cancelled"],
  in_transit: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

export function formatDateTime(value: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleString("uk-UA", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
