import { handleGetProfile } from "@/lib/api/profile";
import type { PagesBindings } from "@/lib/auth/request";

export const onRequestGet: PagesFunction<PagesBindings> = (context) => {
  return handleGetProfile(context.request, context.env);
};
