import { handler, ok, parseId, readJson } from "@/lib/http";
import { requireDispatcher } from "@/lib/session";
import { assignSchema } from "@/schemas";
import { assignResources } from "@/services/trips";

export const POST = handler(async (request: Request, ctx: RouteContext<"/api/trips/[id]/assign">) => {
  await requireDispatcher();
  const id = parseId((await ctx.params).id);
  const input = assignSchema.parse(await readJson(request));
  return ok(await assignResources(id, input.vehicle_id, input.driver_id));
});
