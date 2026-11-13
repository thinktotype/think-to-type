import { describe, expect, it } from "vitest";
import { decryptString } from "@/lib/auth/crypto";
import { createOAuthState, consumeOAuthState } from "@/lib/auth/state";
import { FakePrisma } from "./helpers/fake-prisma";

const secret = "state-test-secret-0123456789-0123456789";
const verifier = "a".repeat(43);

describe("OAuth state", () => {
  it("stores an encrypted one-time payload and consumes it once", async () => {
    const prisma = new FakePrisma();
    const now = new Date("2026-11-13T12:00:00.000Z");
    const { state, expiresAt } = await createOAuthState(prisma.asPrisma(), {
      provider: "google",
      redirectTo: "/practice",
      codeVerifier: verifier,
      nonce: "nonce-value",
      turnstileAction: "login",
      now,
      secret,
    });

    expect(state).toHaveLength(43);
    expect(expiresAt.getTime()).toBe(now.getTime() + 10 * 60_000);
    expect(prisma.oauthStates[0].encryptedPayload).not.toContain("nonce-value");
    expect(await decryptString(prisma.oauthStates[0].encryptedPayload, secret)).not.toBeNull();

    const consumed = await consumeOAuthState(prisma.asPrisma(), {
      state,
      provider: "google",
      secret,
      now,
    });
    expect(consumed).toMatchObject({
      provider: "google",
      redirectTo: "/practice",
      linkUserId: null,
      codeVerifier: verifier,
      nonce: "nonce-value",
      turnstileAction: "login",
    });

    await expect(
      consumeOAuthState(prisma.asPrisma(), { state, provider: "google", secret, now }),
    ).rejects.toMatchObject({ code: "invalid_state" });
  });

  it("rejects a provider mismatch and leaves the state consumable once", async () => {
    const prisma = new FakePrisma();
    const { state } = await createOAuthState(prisma.asPrisma(), {
      provider: "google",
      redirectTo: "/profile",
      codeVerifier: verifier,
      nonce: "n",
      turnstileAction: "login",
      secret,
    });

    await expect(
      consumeOAuthState(prisma.asPrisma(), { state, provider: "github", secret }),
    ).rejects.toMatchObject({ code: "invalid_state" });

    await expect(
      consumeOAuthState(prisma.asPrisma(), { state, provider: "google", secret }),
    ).resolves.toMatchObject({ provider: "google" });
  });

  it("rejects expired states", async () => {
    const prisma = new FakePrisma();
    const now = new Date("2026-11-13T12:00:00.000Z");
    const { state } = await createOAuthState(prisma.asPrisma(), {
      provider: "google",
      redirectTo: "/profile",
      codeVerifier: verifier,
      nonce: "n",
      turnstileAction: "login",
      now,
      secret,
    });

    await expect(
      consumeOAuthState(prisma.asPrisma(), {
        state,
        provider: "google",
        secret,
        now: new Date(now.getTime() + 11 * 60_000),
      }),
    ).rejects.toMatchObject({ code: "invalid_state" });
  });

  it("rejects a payload encrypted with a different secret", async () => {
    const prisma = new FakePrisma();
    const { state } = await createOAuthState(prisma.asPrisma(), {
      provider: "google",
      redirectTo: "/profile",
      codeVerifier: verifier,
      nonce: "n",
      turnstileAction: "login",
      secret,
    });

    await expect(
      consumeOAuthState(prisma.asPrisma(), {
        state,
        provider: "google",
        secret: "different-secret-0123456789-0123456789",
      }),
    ).rejects.toMatchObject({ code: "invalid_state" });
  });

  it("rejects a tampered encrypted payload", async () => {
    const prisma = new FakePrisma();
    const { state } = await createOAuthState(prisma.asPrisma(), {
      provider: "google",
      redirectTo: "/profile",
      codeVerifier: verifier,
      nonce: "n",
      turnstileAction: "login",
      secret,
    });
    const parts = prisma.oauthStates[0].encryptedPayload.split(".");
    const last = parts[2].slice(-1);
    parts[2] = `${parts[2].slice(0, -1)}${last === "A" ? "B" : "A"}`;
    prisma.oauthStates[0].encryptedPayload = parts.join(".");

    await expect(
      consumeOAuthState(prisma.asPrisma(), { state, provider: "google", secret }),
    ).rejects.toMatchObject({ code: "invalid_state" });
  });

  it("rejects arbitrary redirect targets and preserves link user ids", async () => {
    const prisma = new FakePrisma();
    await expect(
      createOAuthState(prisma.asPrisma(), {
        provider: "github",
        redirectTo: "https://evil.example",
        codeVerifier: verifier,
        turnstileAction: "link",
        linkUserId: "user_1",
        secret,
      }),
    ).rejects.toMatchObject({ code: "invalid_request" });

    const { state } = await createOAuthState(prisma.asPrisma(), {
      provider: "github",
      redirectTo: "/profile",
      codeVerifier: verifier,
      turnstileAction: "link",
      linkUserId: "user_1",
      secret,
    });
    await expect(
      consumeOAuthState(prisma.asPrisma(), { state, provider: "github", secret }),
    ).resolves.toMatchObject({ linkUserId: "user_1" });
  });
});
