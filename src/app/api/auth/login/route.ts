import bcrypt from "bcryptjs";
import { createSession } from "@/lib/session";
import { AppError, handler, ok, readJson } from "@/lib/http";
import { loginSchema } from "@/schemas";
import { findUserByLogin } from "@/repositories/users";

export const POST = handler(async (request: Request) => {
  const input = loginSchema.parse(await readJson(request));
  const user = await findUserByLogin(input.login);
  if (!user || !(await bcrypt.compare(input.password, user.password_hash))) {
    throw new AppError(401, "Невірний логін або пароль");
  }
  const session = { userId: user.id, login: user.login, role: user.role, driverId: user.driver_id };
  await createSession(session);
  return ok(session);
});
