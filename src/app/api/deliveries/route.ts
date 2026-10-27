import { handler, ok, readJson } from "@/lib/http";
import { requireDispatcher, requireSession } from "@/lib/session";
import { listDeliveries } from "@/repositories/deliveries";
import { deliverySchema } from "@/schemas";
import { addDelivery } from "@/services/deliveries";

export const GET = handler(async () => {
  const session = await requireSession();
  return ok(await listDeliveries(session.role === "driver" ? { driverId: session.driverId ?? -1 } : {}));
});

export const POST = handler(async (request: Request) => {
  await requireDispatcher();
  const input = deliverySchema.parse(await readJson(request));
  return ok(await addDelivery(input), 201);
});
