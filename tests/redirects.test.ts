import { describe, expect, it } from "vitest";
import { AuthError } from "@/lib/auth/errors";
import {
  callbackUrl,
  normalizeOrigin,
  resolveRequestOrigin,
  safeRedirectPath,
} from "@/lib/auth/redirects";
import { baseEnv, productionEnv } from "./helpers/env";

describe("redirect allowlist", () => {
  it.each(["/", "/profile", "/practice", "/learn", "/games", "/leaderboard", "/results", "/login"])(
    "allows %s",
    (path) => {
      expect(safeRedirectPath(path, "/profile")).toBe(path);
    },
  );

  it("allows one slug segment on known prefixes", () => {
    expect(safeRedirectPath("/learn/home-row-anchors", "/profile")).toBe(
      "/learn/home-row-anchors",
    );
    expect(safeRedirectPath("/games/typing-ninja", "/profile")).toBe("/games/typing-ninja");
  });

  it.each([
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "/profile?next=https://evil.example",
    "/profile#fragment",
    "/unknown",
    "/learn/a/b",
    "/learn/UPPER",
    "/../etc/passwd",
    "/%2F%2Fevil.example",
    "\u0000/profile",
    "",
    "profile",
  ])("rejects %s", (value) => {
    expect(safeRedirectPath(value, "/profile")).toBe("/profile");
  });

  it("uses the fallback for non-strings", () => {
    expect(safeRedirectPath(undefined, "/practice")).toBe("/practice");
    expect(safeRedirectPath(["profile"], "/practice")).toBe("/practice");
    expect(safeRedirectPath("x".repeat(300), "/practice")).toBe("/practice");
  });
});

describe("origin policy", () => {
  it("accepts HTTPS origins without paths, credentials, or query strings", () => {
    expect(normalizeOrigin("https://app.example.com")).toBe("https://app.example.com");
    expect(normalizeOrigin("http://localhost:3000")).toBe("http://localhost:3000");
  });

  it.each([
    "http://app.example.com",
    "https://app.example.com/path",
    "https://app.example.com?x=1",
    "https://user:pass@app.example.com",
    "javascript:alert(1)",
    "not a url",
    "",
  ])("rejects %s", (value) => {
    expect(() => normalizeOrigin(value)).toThrow(AuthError);
  });

  it("allows local ports during development", () => {
    expect(
      resolveRequestOrigin("http://localhost:8787/api/auth/start", baseEnv),
    ).toBe("http://localhost:8787");
  });

  it("rejects origin mismatches outside development", () => {
    expect(() =>
      resolveRequestOrigin("https://evil.example/api/auth/start", productionEnv),
    ).toThrow(expect.objectContaining({ code: "invalid_origin" }));
    expect(
      resolveRequestOrigin("https://app.example.com/api/auth/start", productionEnv),
    ).toBe("https://app.example.com");
  });

  it("builds provider callback URLs from the canonical origin", () => {
    expect(callbackUrl("https://app.example.com", "google")).toBe(
      "https://app.example.com/api/auth/google/callback",
    );
  });
});
