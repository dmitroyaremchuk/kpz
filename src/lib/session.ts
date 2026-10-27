import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { jwtVerify, SignJWT } from "jose";
import { env } from "./env";
import { AppError } from "./http";

export type Role = "dispatcher" | "driver";

export type Session = {
  userId: number;
  login: string;
  role: Role;
  driverId: number | null;
};

const COOKIE = "session";
const MAX_AGE = 60 * 60 * 12;
const key = new TextEncoder().encode(env.sessionSecret);

export async function createSession(session: Session) {
  const token = await new SignJWT({ ...session })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(key);
  const store = await cookies();
  store.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  const store = await cookies();
  store.delete(COOKIE);
}

export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key);
    return {
      userId: payload.userId as number,
      login: payload.login as string,
      role: payload.role as Role,
      driverId: (payload.driverId as number | null) ?? null,
    };
  } catch {
    return null;
  }
}

export async function requireSession() {
  const session = await getSession();
  if (!session) throw new AppError(401, "Потрібна авторизація");
  return session;
}

export async function requireDispatcher() {
  const session = await requireSession();
  if (session.role !== "dispatcher") throw new AppError(403, "Недостатньо прав");
  return session;
}

export async function requirePageSession() {
  const session = await getSession();
  if (!session) redirect("/login");
  return session;
}

export async function requirePageDispatcher() {
  const session = await requirePageSession();
  if (session.role !== "dispatcher") redirect("/");
  return session;
}
