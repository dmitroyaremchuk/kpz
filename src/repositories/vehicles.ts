import { jsCreate, jsGet, jsList, jsPatch, jsRemove, jsReplace } from "@/lib/jsonServer";
import type { Vehicle, VehicleStatus } from "@/lib/types";

export type VehicleInput = Omit<Vehicle, "id">;

export function listVehicles() {
  return jsList<Vehicle>("vehicles", { _sort: "plate", _order: "asc" });
}

export function getVehicle(id: number) {
  return jsGet<Vehicle>("vehicles", id);
}

export function createVehicle(input: VehicleInput) {
  return jsCreate<Vehicle>("vehicles", input);
}

export function updateVehicle(id: number, input: VehicleInput) {
  return jsReplace<Vehicle>("vehicles", id, input);
}

export async function setVehicleStatus(id: number, status: VehicleStatus) {
  await jsPatch("vehicles", id, { status });
}

export function deleteVehicle(id: number) {
  return jsRemove("vehicles", id);
}
