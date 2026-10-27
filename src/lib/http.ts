import { NextResponse } from "next/server";
import { ZodError } from "zod";

export class AppError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ data }, { status });
}

export function fail(status: number, message: string) {
  return NextResponse.json({ error: message }, { status });
}

export async function readJson(request: Request) {
  try {
    return await request.json();
  } catch {
    throw new AppError(400, "Некоректний JSON");
  }
}

export function parseId(value: string) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) throw new AppError(400, "Некоректний id");
  return id;
}

export function handler<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A) => {
    try {
      return await fn(...args);
    } catch (e) {
      if (e instanceof AppError) return fail(e.status, e.message);
      if (e instanceof ZodError) return fail(400, e.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "));
      const message = e instanceof Error ? e.message : "";
      if (message.includes("UNIQUE")) return fail(409, "Запис з такими даними вже існує");
      if (message.includes("FOREIGN KEY")) return fail(409, "Запис пов'язаний з іншими даними");
      console.error(e);
      return fail(500, "Внутрішня помилка сервера");
    }
  };
}
