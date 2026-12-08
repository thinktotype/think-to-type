import { isUniqueConstraintError, type AppDb } from "@/lib/db";
import { AuthError } from "./errors";
import type { AccountIdentity } from "./providers";

export type AccountDecision =
  | { action: "sign-in"; userId: string }
  | { action: "create" }
  | { action: "link"; userId: string }
  | { action: "reject"; code: "account_conflict" | "provider_conflict" | "email_unverified" };

export interface AccountDecisionInput {
  existingAccountUserId: string | null;
  existingEmailUserId: string | null;
  currentUserId: string | null;
  existingUserProviderAccountId: string | null;
  providerAccountId: string;
  email: string | null;
  emailVerified: boolean;
}

/**
 * Pure account-linking policy. Matching email alone never links or merges
 * accounts. Linking only happens after an authenticated user explicitly starts
 * a link flow (currentUserId). New accounts require a verified provider email.
 */
export function decideAccountLink(input: AccountDecisionInput): AccountDecision {
  if (input.existingAccountUserId) {
    if (input.currentUserId && input.currentUserId !== input.existingAccountUserId) {
      return { action: "reject", code: "provider_conflict" };
    }
    if (input.existingEmailUserId && input.existingEmailUserId !== input.existingAccountUserId) {
      return { action: "reject", code: "account_conflict" };
    }
    return { action: "sign-in", userId: input.existingAccountUserId };
  }

  if (input.currentUserId) {
    if (
      input.existingUserProviderAccountId &&
      input.existingUserProviderAccountId !== input.providerAccountId
    ) {
      return { action: "reject", code: "provider_conflict" };
    }
    if (input.existingEmailUserId && input.existingEmailUserId !== input.currentUserId) {
      return { action: "reject", code: "account_conflict" };
    }
    return { action: "link", userId: input.currentUserId };
  }

  if (input.existingEmailUserId) return { action: "reject", code: "account_conflict" };
  if (!input.email || !input.emailVerified) return { action: "reject", code: "email_unverified" };
  return { action: "create" };
}

export async function resolveAccountDecision(
  db: AppDb,
  identity: AccountIdentity,
  linkUserId: string | null,
): Promise<AccountDecision> {
  const existingAccount = await db.findAccountByProvider(
    identity.provider,
    identity.providerAccountId,
  );

  const existingEmailUser = identity.email ? await db.findUserByEmail(identity.email) : null;

  const existingUserProvider = linkUserId
    ? await db.findAccountByUserProvider(linkUserId, identity.provider)
    : null;

  return decideAccountLink({
    existingAccountUserId: existingAccount?.userId ?? null,
    existingEmailUserId: existingEmailUser?.id ?? null,
    currentUserId: linkUserId,
    existingUserProviderAccountId: existingUserProvider?.providerAccountId ?? null,
    providerAccountId: identity.providerAccountId,
    email: identity.email,
    emailVerified: identity.emailVerified,
  });
}

async function findAccountUserId(db: AppDb, identity: AccountIdentity): Promise<string | null> {
  const account = await db.findAccountByProvider(identity.provider, identity.providerAccountId);
  return account?.userId ?? null;
}

export async function applyAccountDecision(
  db: AppDb,
  identity: AccountIdentity,
  decision: AccountDecision,
  options: { now?: Date } = {},
): Promise<{ userId: string; created: boolean; linked: boolean }> {
  const now = options.now ?? new Date();

  if (decision.action === "reject") throw new AuthError(decision.code, 403);

  if (decision.action === "sign-in") {
    return { userId: decision.userId, created: false, linked: false };
  }

  if (decision.action === "create") {
    if (!identity.email || !identity.emailVerified) throw new AuthError("email_unverified", 403);
    let createdUserId: string | null = null;
    try {
      const user = await db.createUser({
        email: identity.email,
        emailVerified: now,
        name: identity.name,
        image: identity.image,
      });
      createdUserId = user.id;
      await db.createAccount({
        userId: user.id,
        type: "oauth",
        provider: identity.provider,
        providerAccountId: identity.providerAccountId,
      });
      return { userId: user.id, created: true, linked: false };
    } catch (error) {
      if (createdUserId) {
        // D1 has no interactive transactions. If the account insert lost a race
        // or failed, remove only the just-created, still-empty user to avoid an orphan.
        await db.deleteUser(createdUserId).catch(() => undefined);
      }
      if (isUniqueConstraintError(error)) {
        const racedUserId = await findAccountUserId(db, identity);
        if (racedUserId) return { userId: racedUserId, created: false, linked: false };
        throw new AuthError("account_conflict", 403);
      }
      throw new AuthError("provider_error", 502);
    }
  }

  // Explicit authenticated link.
  try {
    await db.createAccount({
      userId: decision.userId,
      type: "oauth",
      provider: identity.provider,
      providerAccountId: identity.providerAccountId,
    });
  } catch (error) {
    if (!isUniqueConstraintError(error)) throw new AuthError("provider_error", 502);
    const racedUserId = await findAccountUserId(db, identity);
    if (racedUserId !== decision.userId) throw new AuthError("provider_conflict", 403);
  }

  if (identity.email && identity.emailVerified) {
    await db.setUserEmailIfEmpty(decision.userId, identity.email, now).catch(() => undefined);
  }

  return { userId: decision.userId, created: false, linked: true };
}
