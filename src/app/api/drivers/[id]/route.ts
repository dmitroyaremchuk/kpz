import { AppError, handler, ok, parseId, readJson } from "@/lib/http";
import { requireDispatcher } from "@/lib/session";
import { deleteDriver, getDriver, updateDriver } from "@/repositories/drivers";
import { driverSchema } from "@/schemas";

export const GET = handler(async (_request: Request, ctx: RouteContext<"/api/drivers/[id]">) => {
  await requireDispatcher();
  const driver = await getDriver(parseId((await ctx.params).id));
  if (!driver) throw new AppError(404, "Водія не знайдено");
  return ok(driver);
});

export const PUT = handler(async (request: Request, ctx: RouteContext<"/api/drivers/[id]">) => {
  await requireDispatcher();
  const id = parseId((await ctx.params).id);
  const input = driverSchema.parse(await readJson(request));
  const driver = await updateDriver(id, input);
  if (!driver) throw new AppError(404, "Водія не знайдено");
  return ok(driver);
});

export const DELETE = handler(async (_request: Request, ctx: RouteContext<"/api/drivers/[id]">) => {
  await requireDispatcher();
  if (!(await deleteDriver(parseId((await ctx.params).id)))) throw new AppError(404, "Водія не знайдено");
  return ok(null);
});
