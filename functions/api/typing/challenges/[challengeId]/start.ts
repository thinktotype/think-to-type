import { handleStartChallenge } from "@/lib/api/challenges";
import type { PagesBindings } from "@/lib/auth/request";

export const onRequestPost: PagesFunction<PagesBindings> = (context) => {
  const challengeId = String(context.params.challengeId ?? "");
  return handleStartChallenge(context.request, context.env, challengeId);
};
