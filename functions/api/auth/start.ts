import { handleStart } from "@/lib/auth/handlers";
import type { PagesBindings } from "@/lib/auth/request";

export const onRequestPost: PagesFunction<PagesBindings> = (context) => {
  return handleStart(context.request, context.env);
};
