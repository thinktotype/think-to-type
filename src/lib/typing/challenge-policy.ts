export interface ChallengeStartFields {
  createdAt: Date;
  expiresAt: Date;
  consumedAt: Date | null;
}

export function challengeStartFailure(
  challenge: ChallengeStartFields,
  now = new Date(),
): "consumed" | "expired" | null {
  if (challenge.consumedAt) return "consumed";
  if (challenge.expiresAt <= now || challenge.createdAt.getTime() < now.getTime() - 5 * 60_000) {
    return "expired";
  }
  return null;
}
