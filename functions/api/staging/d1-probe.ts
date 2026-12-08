import { handleD1Probe } from "@/lib/api/staging";
import type { PagesBindings } from "@/lib/auth/request";

export const onRequestPost: PagesFunction<PagesBindings> = (context) => {
  return handleD1Probe(context.request, context.env);
};
