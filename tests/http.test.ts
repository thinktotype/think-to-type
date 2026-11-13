import { describe, expect, it } from "vitest";
import { AuthError } from "@/lib/auth/errors";
import { getClientIp, isSameOriginPost } from "@/lib/auth/http";

describe("rate-limit client identity", () => {
  it("uses Cloudflare's connecting IP and ignores caller-supplied forwarding headers", () => {
    expect(
      getClientIp(
        new Request("https://app.example.com", {
          headers: {
            "cf-connecting-ip": "203.0.113.10",
            "x-forwarded-for": "198.51.100.99",
          },
        }),
      ),
    ).toBe("203.0.113.10");
    expect(() => getClientIp(new Request("https://app.example.com", {
      headers: { "x-forwarded-for": "198.51.100.99" },
    }))).toThrow(AuthError);
    expect(() => getClientIp(new Request("https://app.example.com", {
      headers: { "cf-connecting-ip": "not-an-ip", "x-forwarded-for": "198.51.100.99" },
    }))).toThrow(AuthError);
    expect(getClientIp(new Request("https://app.example.com", { headers: { "cf-connecting-ip": "2001:db8::1" } }))).toBe("2001:db8::1");
  });
});

describe("browser POST origin guard", () => {
  it("requires an exact Origin and rejects cross-site fetch metadata", () => {
    expect(
      isSameOriginPost(
        new Request("https://app.example.com/api/auth/logout", {
          method: "POST",
          headers: { origin: "https://app.example.com", "sec-fetch-site": "same-origin" },
        }),
        "https://app.example.com",
      ),
    ).toBe(true);

    expect(
      isSameOriginPost(new Request("https://app.example.com/api/auth/logout", { method: "POST" }), "https://app.example.com"),
    ).toBe(false);
    expect(
      isSameOriginPost(
        new Request("https://app.example.com/api/auth/logout", {
          method: "POST",
          headers: { origin: "https://evil.example", "sec-fetch-site": "cross-site" },
        }),
        "https://app.example.com",
      ),
    ).toBe(false);
    expect(
      isSameOriginPost(
        new Request("https://app.example.com/api/auth/logout", {
          method: "POST",
          headers: { origin: "https://app.example.com", "sec-fetch-site": "none" },
        }),
        "https://app.example.com",
      ),
    ).toBe(false);
    for (const origin of ["https://app.example.com:443", "https://app.example.com:444", "http://app.example.com", "https://evil.example", "https://app.example.com.evil.example", "not a URL"]) {
      expect(isSameOriginPost(
        new Request("https://app.example.com/api/mutation", { method: "POST", headers: { origin } }),
        "https://app.example.com",
      )).toBe(false);
    }
    expect(isSameOriginPost(
      new Request("https://app.example.com/api/mutation", {
        method: "POST",
        headers: { origin: "https://app.example.com", "sec-fetch-site": "cross-site" },
      }),
      "https://app.example.com",
    )).toBe(false);
  });
});
