import { handleLink } from "@/lib/auth/handlers";
import type { PagesBindings } from "@/lib/auth/request";

export const onRequestPost: PagesFunction<PagesBindings> = (context) => {
  return handleLink(context.request, context.env);
};
