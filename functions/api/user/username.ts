import { handleUpdateUsername } from "@/lib/api/username";
import type { PagesBindings } from "@/lib/auth/request";

export const onRequestPost: PagesFunction<PagesBindings> = (context) => {
  return handleUpdateUsername(context.request, context.env);
};
