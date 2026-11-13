import { describe, expect, it } from "vitest";
import {
  applyAccountDecision,
  decideAccountLink,
  resolveAccountDecision,
  type AccountDecisionInput,
} from "@/lib/auth/accounts";
import type { AccountIdentity } from "@/lib/auth/providers";
import { FakePrisma } from "./helpers/fake-prisma";

const base: AccountDecisionInput = {
  existingAccountUserId: null,
  existingEmailUserId: null,
  currentUserId: null,
  existingUserProviderAccountId: null,
  providerAccountId: "provider-1",
  email: "new@example.com",
  emailVerified: true,
};

const identity: AccountIdentity = {
  provider: "google",
  providerAccountId: "provider-1",
  email: "new@example.com",
  emailVerified: true,
  name: "New User",
  image: null,
};

describe("account linking policy", () => {
  it("signs in an existing linked provider account", () => {
    expect(decideAccountLink({ ...base, existingAccountUserId: "user_1" })).toEqual({
      action: "sign-in",
      userId: "user_1",
    });
  });

  it("never links solely because an email matches", () => {
    expect(
      decideAccountLink({ ...base, existingEmailUserId: "user_1" }),
    ).toEqual({ action: "reject", code: "account_conflict" });
  });

  it("rejects an email merge when an authenticated user links a provider already owned elsewhere", () => {
    expect(
      decideAccountLink({
        ...base,
        currentUserId: "user_2",
        existingEmailUserId: "user_1",
      }),
    ).toEqual({ action: "reject", code: "account_conflict" });
  });

  it("rejects linking a provider account owned by another user", () => {
    expect(
      decideAccountLink({
        ...base,
        currentUserId: "user_2",
        existingAccountUserId: "user_1",
      }),
    ).toEqual({ action: "reject", code: "provider_conflict" });
  });

  it("links only after an explicit authenticated request", () => {
    expect(decideAccountLink({ ...base, currentUserId: "user_2" })).toEqual({
      action: "link",
      userId: "user_2",
    });
  });

  it("rejects a second account for the same provider on one user", () => {
    expect(
      decideAccountLink({
        ...base,
        currentUserId: "user_2",
        existingUserProviderAccountId: "different-provider-id",
      }),
    ).toEqual({ action: "reject", code: "provider_conflict" });
  });

  it("requires a verified email for new accounts", () => {
    expect(decideAccountLink({ ...base, email: null })).toEqual({
      action: "reject",
      code: "email_unverified",
    });
    expect(decideAccountLink({ ...base, emailVerified: false })).toEqual({
      action: "reject",
      code: "email_unverified",
    });
  });

  it("creates a new account for a verified, unused email", () => {
    expect(decideAccountLink(base)).toEqual({ action: "create" });
  });
});

describe("account decision application", () => {
  it("creates the user and provider account", async () => {
    const prisma = new FakePrisma();
    const result = await applyAccountDecision(prisma.asPrisma(), identity, { action: "create" });
    expect(result.created).toBe(true);
    expect(prisma.users).toHaveLength(1);
    expect(prisma.accounts).toHaveLength(1);
    expect(prisma.accounts[0]).toMatchObject({
      userId: result.userId,
      provider: "google",
      providerAccountId: "provider-1",
    });
    expect(prisma.users[0].emailVerified).not.toBeNull();
  });

  it("links a provider to the existing authenticated user without merging users", async () => {
    const prisma = new FakePrisma();
    const user = prisma.seedUser({ email: "owner@example.com", emailVerified: new Date() });
    const result = await applyAccountDecision(prisma.asPrisma(), identity, {
      action: "link",
      userId: user.id,
    });
    expect(result).toMatchObject({ userId: user.id, created: false, linked: true });
    expect(prisma.users).toHaveLength(1);
    expect(prisma.accounts[0]).toMatchObject({ userId: user.id, provider: "google" });
  });

  it("allows a different provider for the same user", async () => {
    const prisma = new FakePrisma();
    const user = prisma.seedUser({ email: "owner@example.com" });
    await applyAccountDecision(prisma.asPrisma(), identity, { action: "link", userId: user.id });
    const otherProvider: AccountIdentity = { ...identity, provider: "github", providerAccountId: "github-1" };
    await applyAccountDecision(prisma.asPrisma(), otherProvider, { action: "link", userId: user.id });
    expect(prisma.accounts.map((row) => row.provider).sort()).toEqual(["github", "google"]);
  });

  it("rejects a provider identity already owned by another user", async () => {
    const prisma = new FakePrisma();
    const firstUser = prisma.seedUser();
    const secondUser = prisma.seedUser();
    await applyAccountDecision(prisma.asPrisma(), identity, { action: "link", userId: firstUser.id });
    await expect(applyAccountDecision(prisma.asPrisma(), identity, { action: "link", userId: secondUser.id }))
      .rejects.toMatchObject({ code: "provider_conflict" });
    expect(prisma.accounts).toHaveLength(1);
  });

  it("uses the unique provider-per-user constraint for concurrent different identity links", async () => {
    const prisma = new FakePrisma();
    const user = prisma.seedUser();
    const first = { ...identity, providerAccountId: "google-one" };
    const second = { ...identity, providerAccountId: "google-two" };
    const outcomes = await Promise.allSettled([
      applyAccountDecision(prisma.asPrisma(), first, { action: "link", userId: user.id }),
      applyAccountDecision(prisma.asPrisma(), second, { action: "link", userId: user.id }),
    ]);
    expect(outcomes.filter((entry) => entry.status === "fulfilled")).toHaveLength(1);
    expect(outcomes.filter((entry) => entry.status === "rejected")).toHaveLength(1);
    expect(prisma.accounts).toHaveLength(1);
  });

  it("recovers from a concurrent account insert instead of creating a duplicate user", async () => {
    const prisma = new FakePrisma();
    const user = prisma.seedUser({ email: "new@example.com", emailVerified: new Date() });
    prisma.accounts.push({
      id: "account_existing",
      userId: user.id,
      type: "oauth",
      provider: "google",
      providerAccountId: "provider-1",
    });

    const result = await applyAccountDecision(prisma.asPrisma(), identity, { action: "create" });
    expect(result.userId).toBe(user.id);
    expect(prisma.users).toHaveLength(1);
  });

  it("throws a generic conflict when an unauthenticated email match exists", async () => {
    const prisma = new FakePrisma();
    prisma.seedUser({ email: "new@example.com", emailVerified: new Date() });

    const decision = await resolveAccountDecision(prisma.asPrisma(), identity, null);
    expect(decision).toEqual({ action: "reject", code: "account_conflict" });
    await expect(
      applyAccountDecision(prisma.asPrisma(), identity, decision),
    ).rejects.toMatchObject({ code: "account_conflict" });
    expect(prisma.accounts).toHaveLength(0);
  });
});
