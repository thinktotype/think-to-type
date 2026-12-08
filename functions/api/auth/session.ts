import { handleSession } from "@/lib/auth/handlers";
import type { PagesBindings } from "@/lib/auth/request";

export const onRequestGet: PagesFunction<PagesBindings> = (context) => {
  return handleSession(context.request, context.env);
};
