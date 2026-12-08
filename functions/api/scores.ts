import { handleGetLeaderboard, handleSubmitScore } from "@/lib/api/scores";
import type { PagesBindings } from "@/lib/auth/request";

export const onRequestGet: PagesFunction<PagesBindings> = (context) => {
  return handleGetLeaderboard(context.request, context.env);
};

export const onRequestPost: PagesFunction<PagesBindings> = (context) => {
  return handleSubmitScore(context.request, context.env);
};
