import { handler, ok, readJson } from "@/lib/http";
import { requireDispatcher, requireSession } from "@/lib/session";
import { createVehicle, listVehicles } from "@/repositories/vehicles";
import { vehicleSchema } from "@/schemas";

export const GET = handler(async () => {
  await requireSession();
  return ok(await listVehicles());
});

export const POST = handler(async (request: Request) => {
  await requireDispatcher();
  const input = vehicleSchema.parse(await readJson(request));
  return ok(await createVehicle(input), 201);
});
