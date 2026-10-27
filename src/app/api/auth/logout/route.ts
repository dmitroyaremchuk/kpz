import { destroySession } from "@/lib/session";
import { handler, ok } from "@/lib/http";

export const POST = handler(async () => {
  await destroySession();
  return ok(null);
});
