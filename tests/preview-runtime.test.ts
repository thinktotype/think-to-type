import { afterEach, describe, expect, it, vi } from "vitest";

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
import { buildRedirectDestination, getLiveSiteOrigin } from "@/lib/redirect-config";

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

describe("Vercel live redirector target validation", () => {
  it("accepts explicit https non-placeholder destinations and preserves paths", () => {
    const origin = getLiveSiteOrigin("https://thinktotype.com/practice");
    expect(origin).toBe("https://thinktotype.com");
    expect(buildRedirectDestination(origin!, "/learn/home-row-anchors", "?mode=focus")).toBe(
      "https://thinktotype.com/learn/home-row-anchors?mode=focus",
    );
  });

  it("rejects placeholders, http links, and vercel.app loop targets", () => {
    expect(getLiveSiteOrigin("https://YOUR-LIVE-SITE-URL.example")).toBeNull();
    expect(getLiveSiteOrigin("https://demo.example")).toBeNull();
    expect(getLiveSiteOrigin("https://think-to-type.vercel.app")).toBeNull();
    expect(getLiveSiteOrigin("http://thinktotype.com")).toBeNull();
    expect(getLiveSiteOrigin("javascript:alert(1)")).toBeNull();
  });
});
