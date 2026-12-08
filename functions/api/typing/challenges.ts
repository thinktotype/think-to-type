import { handleCreateChallenge } from "@/lib/api/challenges";
import type { PagesBindings } from "@/lib/auth/request";

export const onRequestPost: PagesFunction<PagesBindings> = (context) => {
  return handleCreateChallenge(context.request, context.env);
};
