import { handleCallback } from "@/lib/auth/handlers";
import type { PagesBindings } from "@/lib/auth/request";

export const onRequestGet: PagesFunction<PagesBindings> = (context) => {
  const provider = String(context.params.provider ?? "");
  return handleCallback(context.request, context.env, provider);
};
