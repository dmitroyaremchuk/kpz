import { handler, ok, parseId, readJson } from "@/lib/http";
import { requireSession } from "@/lib/session";
import { tripStatusSchema } from "@/schemas";
import { changeTripStatus } from "@/services/trips";

export const POST = handler(async (request: Request, ctx: RouteContext<"/api/trips/[id]/status">) => {
  const session = await requireSession();
  const id = parseId((await ctx.params).id);
  const input = tripStatusSchema.parse(await readJson(request));
  return ok(await changeTripStatus(id, input.status, session));
});
