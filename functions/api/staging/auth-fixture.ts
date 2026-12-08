import { handleAuthFixture } from "@/lib/api/staging";
import type { PagesBindings } from "@/lib/auth/request";

export const onRequestPost: PagesFunction<PagesBindings> = (context) => {
  return handleAuthFixture(context.request, context.env);
};
