import { describe, expect, it } from "vitest";
import {
  base64UrlDecode,
  base64UrlEncode,
  constantTimeEqual,
  decryptString,
  encryptString,
  hmacHex,
  pkceChallenge,
  randomToken,
  sha256Hex,
} from "@/lib/auth/crypto";

describe("crypto", () => {
  it("creates URL-safe random tokens of the expected size", () => {
    const token = randomToken(32);
    expect(token).toHaveLength(43);
    expect(token).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(randomToken(32)).not.toBe(token);
  });

  it("round-trips base64url values", () => {
    const bytes = new Uint8Array([0, 1, 2, 250, 251, 252, 253, 254, 255]);
    expect(base64UrlDecode(base64UrlEncode(bytes))).toEqual(bytes);
  });

  it("hashes with SHA-256", async () => {
    expect(await sha256Hex("abc")).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    );
  });

  it("matches the RFC 7636 PKCE example", async () => {
    const verifier = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk";
    expect(await pkceChallenge(verifier)).toBe(
      "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM",
    );
  });

  it("encrypts and decrypts OAuth state without storing plaintext", async () => {
    const secret = "a-very-long-test-secret-used-for-state-encryption";
    const encrypted = await encryptString('{"nonce":"abc"}', secret);
    expect(encrypted.startsWith("v1.")).toBe(true);
    expect(encrypted).not.toContain("abc");
    expect(await decryptString(encrypted, secret)).toBe('{"nonce":"abc"}');
  });

  it("rejects tampered or cross-key ciphertext", async () => {
    const encrypted = await encryptString("payload", "secret-one-secret-one-secret-one");
    expect(await decryptString(encrypted, "secret-two-secret-two-secret-two")).toBeNull();
    const parts = encrypted.split(".");
    parts[2] = `${parts[2].slice(0, -2)}AA`;
    expect(await decryptString(parts.join("."), "secret-one-secret-one-secret-one")).toBeNull();
    expect(await decryptString("not-a-payload", "secret-one-secret-one-secret-one")).toBeNull();
  });

  it("compares secrets without early exit", () => {
    expect(constantTimeEqual("same", "same")).toBe(true);
    expect(constantTimeEqual("same", "samf")).toBe(false);
    expect(constantTimeEqual("short", "longer")).toBe(false);
  });

  it("derives stable HMAC subjects", async () => {
    const first = await hmacHex("127.0.0.1", "secret");
    const second = await hmacHex("127.0.0.1", "secret");
    expect(first).toBe(second);
    expect(first).not.toBe(await hmacHex("127.0.0.1", "other-secret"));
  });
});
