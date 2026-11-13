import { describe, expect, it, vi } from "vitest";
import {
  enforceRateLimit,
  getRateLimitPolicy,
  rateLimitRetryAfter,
  rateLimitWindowStart,
} from "@/lib/auth/rate-limit";
import { baseEnv } from "./helpers/env";
import { FakePrisma } from "./helpers/fake-prisma";

describe("rate-limit policy", () => {
  it("uses secure defaults", () => {
    expect(getRateLimitPolicy(baseEnv, "init")).toEqual({ limit: 10, windowSeconds: 60 });
    expect(getRateLimitPolicy(baseEnv, "callback")).toEqual({ limit: 20, windowSeconds: 60 });
    expect(getRateLimitPolicy(baseEnv, "create")).toEqual({ limit: 5, windowSeconds: 600 });
    expect(getRateLimitPolicy(baseEnv, "username")).toEqual({ limit: 5, windowSeconds: 600 });
    expect(getRateLimitPolicy(baseEnv, "session")).toEqual({ limit: 60, windowSeconds: 60 });
    expect(getRateLimitPolicy(baseEnv, "logout")).toEqual({ limit: 10, windowSeconds: 60 });
    expect(getRateLimitPolicy(baseEnv, "score")).toEqual({ limit: 12, windowSeconds: 60 });
    expect(getRateLimitPolicy(baseEnv, "leaderboard")).toEqual({ limit: 60, windowSeconds: 60 });
  });

  it("reads overrides and clamps invalid values", () => {
    expect(
      getRateLimitPolicy(
        { ...baseEnv, AUTH_CREATE_LIMIT: "3", AUTH_CREATE_WINDOW: "120" },
        "create",
      ),
    ).toEqual({ limit: 3, windowSeconds: 120 });
    expect(
      getRateLimitPolicy({ ...baseEnv, AUTH_INIT_LIMIT: "-5", AUTH_INIT_WINDOW: "abc" }, "init"),
    ).toEqual({ limit: 10, windowSeconds: 60 });
    expect(getRateLimitPolicy({ ...baseEnv, AUTH_SCORE_LIMIT: "8", AUTH_SCORE_WINDOW: "120" }, "score"))
      .toEqual({ limit: 8, windowSeconds: 120 });
  });

  it("computes fixed windows and retry-after", () => {
    const now = new Date("2026-11-13T12:00:30.500Z").getTime();
    const start = rateLimitWindowStart(now, 60);
    expect(start.toISOString()).toBe("2026-11-13T12:00:00.000Z");
    expect(rateLimitRetryAfter(now, start, 60)).toBe(30);
  });
});

describe("durable rate limiting", () => {
  it("allows the configured quota and rejects the next request", async () => {
    const prisma = new FakePrisma();
    const now = new Date("2026-11-13T12:00:30.000Z");
    for (let attempt = 1; attempt <= 10; attempt += 1) {
      const result = await enforceRateLimit({
        prisma: prisma.asPrisma(),
        env: { ...baseEnv, AUTH_INIT_LIMIT: "2" },
        action: "init",
        subject: "hashed-ip",
        now,
      });
      expect(result.allowed).toBe(attempt <= 2);
    }
    const denied = await enforceRateLimit({
      prisma: prisma.asPrisma(),
      env: { ...baseEnv, AUTH_INIT_LIMIT: "2" },
      action: "init",
      subject: "hashed-ip",
      now,
    });
    expect(denied).toMatchObject({ allowed: false, source: "d1" });
    expect(denied.retryAfter).toBeGreaterThan(0);
  });

  it("skips D1 when the edge binding rejects the request", async () => {
    const prisma = new FakePrisma();
    const limiter = vi.fn(async () => ({ success: false }));
    const result = await enforceRateLimit({
      prisma: prisma.asPrisma(),
      env: { ...baseEnv, AUTH_RATE_LIMITER: { limit: limiter } },
      action: "callback",
      subject: "hashed-ip",
    });
    expect(result).toMatchObject({ allowed: false, source: "edge" });
    expect(limiter).toHaveBeenCalledWith({ key: "callback:hashed-ip" });
    expect(prisma.rateLimits).toHaveLength(0);
  });

  it("falls back to D1 when the edge binding throws", async () => {
    const prisma = new FakePrisma();
    const result = await enforceRateLimit({
      prisma: prisma.asPrisma(),
      env: {
        ...baseEnv,
        AUTH_RATE_LIMITER: {
          limit: async () => {
            throw new Error("binding unavailable");
          },
        },
      },
      action: "username",
      subject: "hashed-subject",
      now: new Date("2026-11-13T12:00:00.000Z"),
    });
    expect(result.allowed).toBe(true);
    expect(prisma.rateLimits).toHaveLength(1);
  });

  it("fails closed when authoritative D1 rate-limit storage fails", async () => {
    const prisma = new FakePrisma();
    prisma.$queryRaw = async () => { throw new Error("database unavailable"); };
    await expect(enforceRateLimit({
      prisma: prisma.asPrisma(), env: baseEnv, action: "init", subject: "hashed-ip",
    })).rejects.toMatchObject({ code: "unavailable", status: 503 });
  });
});
