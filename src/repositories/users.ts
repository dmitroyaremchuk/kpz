import { jsCreate, jsList } from "@/lib/jsonServer";
import type { User } from "@/lib/types";

export async function findUserByLogin(login: string) {
  const users = await jsList<User>("users", { login });
  return users.find((u) => u.login === login);
}

export function createUser(login: string, passwordHash: string, role: User["role"], driverId: number | null) {
  return jsCreate("users", { login, password_hash: passwordHash, role, driver_id: driverId });
}
