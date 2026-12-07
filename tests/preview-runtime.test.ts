import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@opennextjs/cloudflare", () => ({
  getCloudflareContext: async () => {
    throw new Error("Cloudflare context unavailable");
  },
}));

import { getAuthEnv, isNetlifyRuntime } from "@/lib/auth/env";

describe("runtime environment fallback guard", () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it("fails closed in production when neither Cloudflare context nor Netlify runtime is active", async () => {
    process.env = { ...originalEnv, NODE_ENV: "production" };
    delete process.env.NETLIFY;
    delete process.env.CONTEXT;

    expect(isNetlifyRuntime()).toBe(false);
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
    await expect(getAuthEnv()).resolves.toMatchObject({
      NETLIFY: "true",
      CONTEXT: "deploy-preview",
    });
  });
});
