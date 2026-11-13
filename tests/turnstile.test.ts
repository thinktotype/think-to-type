import { describe, expect, it, vi } from "vitest";
import { AuthError } from "@/lib/auth/errors";
import {
  validateTurnstileResult,
  verifyTurnstile,
  verifyTurnstileForAction,
} from "@/lib/auth/turnstile";
import { baseEnv, productionEnv } from "./helpers/env";

const now = new Date("2026-11-13T12:00:00.000Z").getTime();
const validResult = {
  success: true,
  hostname: "app.example.com",
  action: "login",
  challenge_ts: new Date(now - 10_000).toISOString(),
};

describe("Turnstile response validation", () => {
  it("accepts a fresh response bound to the action and hostname", () => {
    expect(
      validateTurnstileResult(validResult, {
        action: "login",
        hostnames: ["app.example.com"],
        now,
      }),
    ).toBe(true);
  });

  it("rejects success=false", () => {
    expect(
      validateTurnstileResult({ ...validResult, success: false }, {
        action: "login",
        hostnames: ["app.example.com"],
        now,
      }),
    ).toBe(false);
  });

  it("rejects a different action or hostname", () => {
    expect(
      validateTurnstileResult(validResult, {
        action: "username",
        hostnames: ["app.example.com"],
        now,
      }),
    ).toBe(false);
    expect(
      validateTurnstileResult(validResult, {
        action: "login",
        hostnames: ["other.example.com"],
        now,
      }),
    ).toBe(false);
  });

  it("rejects stale, future, or malformed timestamps", () => {
    expect(
      validateTurnstileResult(
        { ...validResult, challenge_ts: new Date(now - 301_000).toISOString() },
        { action: "login", hostnames: ["app.example.com"], now },
      ),
    ).toBe(false);
    expect(
      validateTurnstileResult(
        { ...validResult, challenge_ts: new Date(now + 61_000).toISOString() },
        { action: "login", hostnames: ["app.example.com"], now },
      ),
    ).toBe(false);
    expect(
      validateTurnstileResult(
        { ...validResult, challenge_ts: "not-a-date" },
        { action: "login", hostnames: ["app.example.com"], now },
      ),
    ).toBe(false);
  });

  it("allows the documented test hostname only for the test secret", () => {
    const testResult = { ...validResult, hostname: "example.com" };
    expect(
      validateTurnstileResult(testResult, {
        action: "login",
        hostnames: ["localhost"],
        now,
        allowTestHostname: true,
      }),
    ).toBe(true);
    expect(
      validateTurnstileResult(testResult, {
        action: "login",
        hostnames: ["localhost"],
        now,
      }),
    ).toBe(false);
  });
});

describe("Turnstile siteverify", () => {
  it("posts the token and validates the response", async () => {
    const fetchImpl = vi.fn(async (_url: string | URL | Request, _init?: RequestInit) =>
      new Response(JSON.stringify(validResult), { status: 200 }),
    );
    await verifyTurnstile({
      token: "turnstile-token",
      secret: "secret",
      action: "login",
      hostnames: ["app.example.com"],
      now,
      fetchImpl,
    });
    expect(fetchImpl).toHaveBeenCalledOnce();
    const body = String((fetchImpl.mock.calls[0][1] as RequestInit).body);
    expect(body).toContain("response=turnstile-token");
    expect(body).toContain("secret=secret");
  });

  it("fails closed for missing, oversized, or rejected tokens", async () => {
    await expect(
      verifyTurnstile({
        token: null,
        secret: "secret",
        action: "login",
        hostnames: ["app.example.com"],
      }),
    ).rejects.toBeInstanceOf(AuthError);

    await expect(
      verifyTurnstile({
        token: "x".repeat(5_000),
        secret: "secret",
        action: "login",
        hostnames: ["app.example.com"],
      }),
    ).rejects.toMatchObject({ code: "turnstile_failed" });

    await expect(
      verifyTurnstile({
        token: "token",
        secret: "secret",
        action: "login",
        hostnames: ["app.example.com"],
        fetchImpl: async () =>
          new Response(JSON.stringify({ ...validResult, success: false }), { status: 200 }),
      }),
    ).rejects.toMatchObject({ code: "turnstile_failed" });
  });

  it("bypasses the challenge only in development without a secret", async () => {
    await expect(
      verifyTurnstileForAction({
        env: baseEnv,
        action: "login",
        token: null,
        origin: "http://localhost:3000",
        remoteIp: "127.0.0.1",
      }),
    ).resolves.toBeUndefined();

    await expect(
      verifyTurnstileForAction({
        env: productionEnv,
        action: "login",
        token: null,
        origin: "https://app.example.com",
        remoteIp: "203.0.113.1",
      }),
    ).rejects.toMatchObject({ code: "unavailable" });
  });

  it("requires a token when a Turnstile secret is configured", async () => {
    await expect(
      verifyTurnstileForAction({
        env: { ...baseEnv, TURNSTILE_SECRET_KEY: "configured" },
        action: "link",
        token: null,
        origin: "http://localhost:3000",
        remoteIp: "127.0.0.1",
        fetchImpl: async () => new Response("{}", { status: 200 }),
      }),
    ).rejects.toMatchObject({ code: "turnstile_failed" });
  });

  it("rejects a replay when Siteverify reports the token as already used", async () => {
    let redeemed = false;
    const fetchImpl = vi.fn(async (_url: string | URL | Request, init?: RequestInit) => {
      const form = new URLSearchParams(String(init?.body ?? ""));
      const isFirstUse = form.get("response") === "single-use-token" && !redeemed;
      redeemed = true;
      return new Response(JSON.stringify(isFirstUse
        ? validResult
        : { ...validResult, success: false, "error-codes": ["timeout-or-duplicate"] }), { status: 200 });
    });
    const input = {
      token: "single-use-token",
      secret: "secret",
      action: "login",
      hostnames: ["app.example.com"],
      now,
      fetchImpl,
    };
    await expect(verifyTurnstile(input)).resolves.toBeUndefined();
    await expect(verifyTurnstile(input)).rejects.toMatchObject({ code: "turnstile_failed" });
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });
});
