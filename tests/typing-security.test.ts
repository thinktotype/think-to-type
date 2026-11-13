import { describe, expect, it } from "vitest";
import { createTypingPrompt } from "@/lib/typing/content";
import { calculateTypingScore } from "@/lib/typing/scoring";
import { parseScorePageSize } from "@/lib/typing/pagination";
import { challengeStartFailure } from "@/lib/typing/challenge-policy";

describe("server-issued typing challenge content", () => {
  it("creates bounded prompt text for each supported content mode", () => {
    for (const mode of ["english", "javascript", "python", "html"] as const) {
      const prompt = createTypingPrompt({ mode, durationSeconds: 15 });
      expect(prompt.length).toBeGreaterThanOrEqual(15 * 25 + 100);
      expect(prompt.length).toBeLessThanOrEqual(8_000);
      if (mode === "javascript") expect(prompt).toMatch(/const|function|return|=>/);
      if (mode === "python") expect(prompt).toMatch(/def|class|return|import/);
      if (mode === "html") expect(prompt).toMatch(/<|>/);
    }
  });
});

describe("authoritative typing scoring", () => {
  it("derives speed, accuracy, character counts, missed characters and wrong target keys", () => {
    expect(calculateTypingScore({ prompt: "abcde fghij", typedText: "abcXe fghi", durationMs: 10_000, maxDurationSeconds: 15 })).toEqual({
      wpm: 11,
      accuracy: 90,
      correctChars: 9,
      incorrectChars: 1,
      missedChars: 1,
      durationMs: 10_000,
      missedKeys: JSON.stringify({ d: 1 }),
    });
  });

  it("rejects empty, extra, implausibly fast, too-short or over-duration results", () => {
    const base = { prompt: "a".repeat(500), typedText: "a".repeat(30), durationMs: 10_000, maxDurationSeconds: 15 };
    expect(calculateTypingScore({ ...base, typedText: "" })).toBeNull();
    expect(calculateTypingScore({ ...base, typedText: "a".repeat(501) })).toBeNull();
    expect(calculateTypingScore({ ...base, durationMs: 2_999 })).toBeNull();
    expect(calculateTypingScore({ ...base, typedText: "a".repeat(100), durationMs: 3_000 })).toBeNull();
    expect(calculateTypingScore({ ...base, durationMs: 20_001 })).toBeNull();
  });
});

describe("profile pagination bounds", () => {
  it("defaults to twenty and refuses invalid or overlarge page sizes", () => {
    expect(parseScorePageSize(null)).toBe(20);
    expect(parseScorePageSize("1")).toBe(1);
    expect(parseScorePageSize("50")).toBe(50);
    for (const value of ["0", "51", "999", "-1", "1.5", "x"]) expect(parseScorePageSize(value)).toBeNull();
  });
});

describe("challenge start and expiration policy", () => {
  const now = new Date("2026-11-13T12:00:00.000Z");

  it("allows a fresh unconsumed challenge and rejects expired or consumed challenges", () => {
    expect(challengeStartFailure({
      createdAt: new Date(now.getTime() - 30_000),
      expiresAt: new Date(now.getTime() + 300_000),
      consumedAt: null,
    }, now)).toBeNull();
    expect(challengeStartFailure({
      createdAt: new Date(now.getTime() - 301_000),
      expiresAt: new Date(now.getTime() + 300_000),
      consumedAt: null,
    }, now)).toBe("expired");
    expect(challengeStartFailure({
      createdAt: new Date(now.getTime() - 30_000),
      expiresAt: new Date(now.getTime() - 1),
      consumedAt: null,
    }, now)).toBe("expired");
    expect(challengeStartFailure({
      createdAt: new Date(now.getTime() - 30_000),
      expiresAt: new Date(now.getTime() + 300_000),
      consumedAt: now,
    }, now)).toBe("consumed");
  });
});
