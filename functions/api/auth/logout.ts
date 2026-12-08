import { handleLogout } from "@/lib/auth/handlers";
import type { PagesBindings } from "@/lib/auth/request";

export const onRequestPost: PagesFunction<PagesBindings> = (context) => {
  return handleLogout(context.request, context.env);
};
