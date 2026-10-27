import { handler, ok, readJson } from "@/lib/http";
import { requireDispatcher, requireSession } from "@/lib/session";
import { addEvent } from "@/repositories/events";
import { createTrip, listTrips } from "@/repositories/trips";
import { tripSchema } from "@/schemas";

export const GET = handler(async () => {
  const session = await requireSession();
  return ok(await listTrips(session.role === "driver" ? { driverId: session.driverId ?? -1 } : {}));
});

export const POST = handler(async (request: Request) => {
  await requireDispatcher();
  const input = tripSchema.parse(await readJson(request));
  const trip = await createTrip(input);
  await addEvent(trip.id, "created", `${trip.origin} → ${trip.destination}`);
  return ok(trip, 201);
});
