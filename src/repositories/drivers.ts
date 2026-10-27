import { jsCreate, jsGet, jsList, jsRemove, jsReplace } from "@/lib/jsonServer";
import type { Driver } from "@/lib/types";

export type DriverInput = Omit<Driver, "id">;

export function listDrivers() {
  return jsList<Driver>("drivers", { _sort: "full_name", _order: "asc" });
}

export function getDriver(id: number) {
  return jsGet<Driver>("drivers", id);
}

export function createDriver(input: DriverInput) {
  return jsCreate<Driver>("drivers", input);
}

export function updateDriver(id: number, input: DriverInput) {
  return jsReplace<Driver>("drivers", id, input);
}

export function deleteDriver(id: number) {
  return jsRemove("drivers", id);
}
