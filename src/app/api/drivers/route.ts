import { handler, ok, readJson } from "@/lib/http";
import { requireDispatcher } from "@/lib/session";
import { createDriver, listDrivers } from "@/repositories/drivers";
import { driverSchema } from "@/schemas";

export const GET = handler(async () => {
  await requireDispatcher();
  return ok(await listDrivers());
});

export const POST = handler(async (request: Request) => {
  await requireDispatcher();
  const input = driverSchema.parse(await readJson(request));
  return ok(await createDriver(input), 201);
});
