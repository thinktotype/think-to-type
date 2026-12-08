import fs from "node:fs";
import { describe, expect, it } from "vitest";

interface RoutesJson {
  version: number;
  include: string[];
  exclude: string[];
}

function matchesPattern(pathname: string, pattern: string): boolean {
  if (pattern.endsWith("*")) {
    return pathname.startsWith(pattern.slice(0, -1));
  }
  return pathname === pattern;
}

describe("Cloudflare Pages routing and headers", () => {
  const routes = JSON.parse(fs.readFileSync("public/_routes.json", "utf8")) as RoutesJson;
  const headersText = fs.readFileSync("public/_headers", "utf8");

  it("keeps static UI routes off Functions invocations so page loads stay unlimited", () => {
    expect(routes.version).toBe(1);
    expect(routes.include.length + routes.exclude.length).toBeLessThanOrEqual(100);
    for (const staticPath of [
      "/",
      "/practice",
      "/results",
      "/learn",
      "/learn/home-row-anchors",
      "/games",
      "/games/typing-ninja",
      "/leaderboard",
      "/profile",
      "/login",
      "/assets/index.js",
    ]) {
      const invokesFunction = routes.include.some((pattern) => matchesPattern(staticPath, pattern));
      expect(invokesFunction, `${staticPath} must not invoke a Pages Function`).toBe(false);
    }
  });

  it("routes API endpoints and sensitive probes through Pages Functions", () => {
    for (const dynamicPath of [
      "/api/auth/session",
      "/api/auth/start",
      "/api/scores",
      "/.env.local",
      "/.git/config",
      "/wp-admin/install.php",
      "/phpmyadmin/index.php",
    ]) {
      const invokesFunction = routes.include.some((pattern) => matchesPattern(dynamicPath, pattern));
      expect(invokesFunction, `${dynamicPath} should route through Pages Functions`).toBe(true);
    }
  });

  it("publishes restrictive baseline security headers for Pages static assets", () => {
    expect(headersText).toContain("X-Content-Type-Options: nosniff");
    expect(headersText).toContain("X-Frame-Options: DENY");
    expect(headersText).toContain("Content-Security-Policy-Report-Only:");
    expect(headersText).toContain("https://challenges.cloudflare.com");
    expect(headersText).toContain("/assets/*");
  });
});
