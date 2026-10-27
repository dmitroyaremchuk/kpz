import { handler, ok, parseId, readJson } from "@/lib/http";
import { requireDispatcher, requireSession } from "@/lib/session";
import { deliveryUpdateSchema } from "@/schemas";
import { editDelivery, loadDelivery, removeDelivery } from "@/services/deliveries";
import { assertTripAccess, loadTrip } from "@/services/trips";

export const GET = handler(async (_request: Request, ctx: RouteContext<"/api/deliveries/[id]">) => {
  const session = await requireSession();
  const delivery = await loadDelivery(parseId((await ctx.params).id));
  assertTripAccess(await loadTrip(delivery.trip_id), session);
  return ok(delivery);
});

export const PUT = handler(async (request: Request, ctx: RouteContext<"/api/deliveries/[id]">) => {
  await requireDispatcher();
  const id = parseId((await ctx.params).id);
  const input = deliveryUpdateSchema.parse(await readJson(request));
  return ok(await editDelivery(id, input));
});

export const DELETE = handler(async (_request: Request, ctx: RouteContext<"/api/deliveries/[id]">) => {
  await requireDispatcher();
  await removeDelivery(parseId((await ctx.params).id));
  return ok(null);
});
