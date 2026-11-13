import { describe, expect, it } from "vitest";
import { verifyGoogleIdToken } from "@/lib/auth/oidc";
import { createGoogleSigner, type SignOptions } from "./helpers/jwt";

const now = new Date("2026-11-13T12:00:00.000Z");
type Signer = Awaited<ReturnType<typeof createGoogleSigner>>;

function token(signer: Signer, options: SignOptions = {}): Promise<string> {
  return signer.sign({ nowMs: now.getTime(), ...options });
}

async function verify(idToken: string, signer: Signer, nonce = "nonce") {
  return verifyGoogleIdToken({
    idToken,
    clientId: "google-client-id",
    nonce,
    jwks: signer.jwks,
    now,
  });
}

describe("Google ID token validation", () => {
  it("accepts a correctly signed token with matching issuer, audience, expiry, and nonce", async () => {
    const signer = await createGoogleSigner();
    const value = await token(signer, { nonce: "nonce" });
    await expect(verify(value, signer)).resolves.toEqual({
      sub: "google-subject",
      email: "user@example.com",
      emailVerified: true,
      name: null,
      picture: null,
    });
  });

  it("rejects an invalid signature", async () => {
    const signer = await createGoogleSigner();
    const value = await token(signer, {
      nonce: "nonce",
      privateKey: signer.alternatePrivateKey,
    });
    await expect(verify(value, signer)).rejects.toMatchObject({ code: "invalid_token" });
  });

  it("rejects the wrong issuer or audience", async () => {
    const signer = await createGoogleSigner();
    await expect(
      verify(await token(signer, { nonce: "nonce", issuer: "https://evil.example" }), signer),
    ).rejects.toMatchObject({ code: "invalid_token" });
    await expect(
      verify(await token(signer, { nonce: "nonce", audience: "other-client" }), signer),
    ).rejects.toMatchObject({ code: "invalid_token" });
  });

  it("accepts a single audience and multiple audiences only with matching azp", async () => {
    const signer = await createGoogleSigner();
    await expect(verify(await token(signer, { nonce: "nonce", audience: "google-client-id" }), signer)).resolves.toMatchObject({ sub: "google-subject" });
    await expect(verify(await token(signer, {
      nonce: "nonce", audience: ["google-client-id", "other-client"], azp: "google-client-id",
    }), signer)).resolves.toMatchObject({ sub: "google-subject" });
  });

  it("requires azp for multiple audiences and rejects malformed audiences", async () => {
    const signer = await createGoogleSigner();
    for (const options of [
      { audience: ["google-client-id", "other-client"] },
      { audience: ["google-client-id", "other-client"], azp: "other-client" },
      { audience: ["other-client", "another-client"], azp: "google-client-id" },
      { audience: [] },
    ]) {
      await expect(verify(await token(signer, { nonce: "nonce", ...options }), signer)).rejects.toMatchObject({ code: "invalid_token" });
    }
  });

  it("rejects expired tokens and tokens older than the accepted age", async () => {
    const signer = await createGoogleSigner();
    await expect(
      verify(await token(signer, { nonce: "nonce", expiresIn: -120, issuedAtOffset: -400 }), signer),
    ).rejects.toMatchObject({ code: "invalid_token" });

    const value = await token(signer, { nonce: "nonce", expiresIn: 3_600 });
    await expect(
      verifyGoogleIdToken({
        idToken: value,
        clientId: "google-client-id",
        nonce: "nonce",
        jwks: signer.jwks,
        now: new Date(now.getTime() + 12 * 60_000),
      }),
    ).rejects.toMatchObject({ code: "invalid_token" });
  });

  it("rejects a missing or mismatched nonce", async () => {
    const signer = await createGoogleSigner();
    await expect(
      verify(await token(signer, { includeNonce: false }), signer),
    ).rejects.toMatchObject({ code: "invalid_nonce" });
    await expect(
      verify(await token(signer, { nonce: "other" }), signer),
    ).rejects.toMatchObject({ code: "invalid_nonce" });
  });

  it("requires an email and preserves the verified flag", async () => {
    const signer = await createGoogleSigner();
    await expect(
      verify(await token(signer, { nonce: "nonce", emailVerified: false }), signer),
    ).resolves.toMatchObject({
      email: "user@example.com",
      emailVerified: false,
    });

    await expect(
      verify(await token(signer, { nonce: "nonce", email: "" }), signer),
    ).rejects.toMatchObject({ code: "email_unverified" });
  });
});
