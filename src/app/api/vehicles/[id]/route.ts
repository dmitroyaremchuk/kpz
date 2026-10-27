import { AppError, handler, ok, parseId, readJson } from "@/lib/http";
import { requireDispatcher, requireSession } from "@/lib/session";
import { deleteVehicle, getVehicle, updateVehicle } from "@/repositories/vehicles";
import { vehicleSchema } from "@/schemas";

export const GET = handler(async (_request: Request, ctx: RouteContext<"/api/vehicles/[id]">) => {
  await requireSession();
  const vehicle = await getVehicle(parseId((await ctx.params).id));
  if (!vehicle) throw new AppError(404, "Транспорт не знайдено");
  return ok(vehicle);
});

export const PUT = handler(async (request: Request, ctx: RouteContext<"/api/vehicles/[id]">) => {
  await requireDispatcher();
  const id = parseId((await ctx.params).id);
  const input = vehicleSchema.parse(await readJson(request));
  const vehicle = await updateVehicle(id, input);
  if (!vehicle) throw new AppError(404, "Транспорт не знайдено");
  return ok(vehicle);
});

export const DELETE = handler(async (_request: Request, ctx: RouteContext<"/api/vehicles/[id]">) => {
  await requireDispatcher();
  if (!(await deleteVehicle(parseId((await ctx.params).id)))) throw new AppError(404, "Транспорт не знайдено");
  return ok(null);
});
