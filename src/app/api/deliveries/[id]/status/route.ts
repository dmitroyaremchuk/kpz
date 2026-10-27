import { handler, ok, parseId, readJson } from "@/lib/http";
import { requireSession } from "@/lib/session";
import { deliveryStatusSchema } from "@/schemas";
import { markDelivery } from "@/services/deliveries";

export const POST = handler(async (request: Request, ctx: RouteContext<"/api/deliveries/[id]/status">) => {
  const session = await requireSession();
  const id = parseId((await ctx.params).id);
  const input = deliveryStatusSchema.parse(await readJson(request));
  return ok(await markDelivery(id, input.status, input.note, session));
});
