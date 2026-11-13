import { describe, expect, it } from "vitest";
import { CONTENT_SECURITY_POLICY_REPORT_ONLY } from "@/lib/security/csp";

describe("Content Security Policy report-only configuration", () => {
  it("uses a restrictive observation policy with required app and Turnstile origins", () => {
    expect(CONTENT_SECURITY_POLICY_REPORT_ONLY).toContain("default-src 'self'");
    expect(CONTENT_SECURITY_POLICY_REPORT_ONLY).toContain("object-src 'none'");
    expect(CONTENT_SECURITY_POLICY_REPORT_ONLY).toContain("https://challenges.cloudflare.com");
    expect(CONTENT_SECURITY_POLICY_REPORT_ONLY).toContain("https://images.unsplash.com");
    expect(CONTENT_SECURITY_POLICY_REPORT_ONLY).toContain("https://avatars.githubusercontent.com");
    expect(CONTENT_SECURITY_POLICY_REPORT_ONLY).toContain("https://lh3.googleusercontent.com");
    expect(CONTENT_SECURITY_POLICY_REPORT_ONLY).not.toMatch(/unsafe-inline|unsafe-eval|\*\./);
  });
});
