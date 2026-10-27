import { AppError, handler, ok, parseId, readJson } from "@/lib/http";
import { requireDispatcher, requireSession } from "@/lib/session";
import { listDeliveries } from "@/repositories/deliveries";
import { listEvents } from "@/repositories/events";
import { updateTrip } from "@/repositories/trips";
import { assertEditable, assertTripAccess, loadTrip, removeTrip } from "@/services/trips";
import { tripSchema } from "@/schemas";

export const GET = handler(async (_request: Request, ctx: RouteContext<"/api/trips/[id]">) => {
  const session = await requireSession();
  const trip = await loadTrip(parseId((await ctx.params).id));
  assertTripAccess(trip, session);
  return ok({ ...trip, deliveries: await listDeliveries({ tripId: trip.id }), events: await listEvents(trip.id) });
});

export const PUT = handler(async (request: Request, ctx: RouteContext<"/api/trips/[id]">) => {
  await requireDispatcher();
  const id = parseId((await ctx.params).id);
  assertEditable(await loadTrip(id));
  const input = tripSchema.parse(await readJson(request));
  const trip = await updateTrip(id, input);
  if (!trip) throw new AppError(404, "Рейс не знайдено");
  return ok(trip);
});

export const DELETE = handler(async (_request: Request, ctx: RouteContext<"/api/trips/[id]">) => {
  await requireDispatcher();
  const id = parseId((await ctx.params).id);
  await removeTrip(id);
  return ok(null);
});
