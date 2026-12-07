import { afterEach, describe, expect, it, vi } from "vitest";
import type { NextRequest } from "next/server";

vi.mock("@opennextjs/cloudflare", () => ({
  getCloudflareContext: async () => {
    throw new Error("Cloudflare context unavailable");
  },
}));

import {
  getAuthEnv,
  isNetlifyRuntime,
  isPreviewSandboxRuntime,
  isVercelRuntime,
} from "@/lib/auth/env";
import { middleware } from "@/middleware";
import {
  buildRedirectDestination,
  DEFAULT_LIVE_SITE_URL,
  getLiveSiteOrigin,
  VERCEL_REDIRECT_DELAY_MS,
} from "@/lib/redirect-config";

function mockRequest(pathname: string, search = "", method = "GET"): NextRequest {
  return { nextUrl: { pathname, search }, method } as unknown as NextRequest;
}

describe("runtime environment fallback guard", () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it("fails closed in production when neither Cloudflare context nor preview runtime is active", async () => {
    process.env = { ...originalEnv, NODE_ENV: "production" };
    delete process.env.NETLIFY;
    delete process.env.CONTEXT;
    delete process.env.VERCEL;
    delete process.env.VERCEL_ENV;

    expect(isNetlifyRuntime()).toBe(false);
    expect(isVercelRuntime()).toBe(false);
    expect(isPreviewSandboxRuntime()).toBe(false);
    await expect(getAuthEnv()).rejects.toThrow("Cloudflare context unavailable");
  });

  it("detects Netlify deploy-preview, branch-deploy, and production UI sandbox runtimes safely", async () => {
    process.env = {
      ...originalEnv,
      NODE_ENV: "production",
      NETLIFY: "true",
      CONTEXT: "deploy-preview",
      TURNSTILE_SITE_KEY: "",
    };

    expect(isNetlifyRuntime()).toBe(true);
    expect(isVercelRuntime()).toBe(false);
    expect(isPreviewSandboxRuntime()).toBe(true);
    await expect(getAuthEnv()).resolves.toMatchObject({
      NETLIFY: "true",
      CONTEXT: "deploy-preview",
    });
  });

  it("detects Vercel deployments safely without triggering Netlify flag", async () => {
    process.env = {
      ...originalEnv,
      NODE_ENV: "production",
      VERCEL: "1",
      VERCEL_ENV: "production",
    };

    expect(isVercelRuntime()).toBe(true);
    expect(isNetlifyRuntime()).toBe(false);
    expect(isPreviewSandboxRuntime()).toBe(true);
    await expect(getAuthEnv()).resolves.toMatchObject({
      VERCEL: "1",
      VERCEL_ENV: "production",
    });
  });
});

describe("Vercel live redirector target validation and instant edge redirect", () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it("defaults to https://think-to-type.pages.dev with zero delay", () => {
    expect(DEFAULT_LIVE_SITE_URL).toBe("https://think-to-type.pages.dev");
    expect(VERCEL_REDIRECT_DELAY_MS).toBe(0);
    expect(getLiveSiteOrigin()).toBe("https://think-to-type.pages.dev");
  });

  it("accepts explicit https non-placeholder destinations and preserves paths", () => {
    const origin = getLiveSiteOrigin("https://think-to-type.pages.dev/practice");
    expect(origin).toBe("https://think-to-type.pages.dev");
    expect(buildRedirectDestination(origin!, "/learn/home-row-anchors", "?mode=focus")).toBe(
      "https://think-to-type.pages.dev/learn/home-row-anchors?mode=focus",
    );
  });

  it("rejects placeholders, http links, and vercel.app loop targets", () => {
    expect(getLiveSiteOrigin("https://YOUR-LIVE-SITE-URL.example")).toBeNull();
    expect(getLiveSiteOrigin("https://demo.example")).toBeNull();
    expect(getLiveSiteOrigin("https://think-to-type.vercel.app")).toBeNull();
    expect(getLiveSiteOrigin("http://thinktotype.com")).toBeNull();
    expect(getLiveSiteOrigin("javascript:alert(1)")).toBeNull();
  });

  it("performs an instant 307 redirect in middleware on Vercel while preserving sensitive 404 guards", () => {
    process.env = { ...originalEnv, VERCEL: "1", VERCEL_ENV: "production" };
    delete process.env.NEXT_PUBLIC_LIVE_SITE_URL;

    const redirectResponse = middleware(mockRequest("/practice", "?mode=js"));
    expect(redirectResponse.status).toBe(307);
    expect(redirectResponse.headers.get("location")).toBe(
      "https://think-to-type.pages.dev/practice?mode=js",
    );

    const sensitiveResponse = middleware(mockRequest("/.env.local"));
    expect(sensitiveResponse.status).toBe(404);
  });
});
