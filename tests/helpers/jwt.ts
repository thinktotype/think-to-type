import {
  createLocalJWKSet,
  exportJWK,
  generateKeyPair,
  SignJWT,
  type JWTVerifyGetKey,
} from "jose";

export interface SignOptions {
  nonce?: string;
  email?: string;
  emailVerified?: boolean;
  subject?: string;
  issuer?: string;
  audience?: string | string[];
  azp?: string;
  expiresIn?: number;
  issuedAtOffset?: number;
  privateKey?: CryptoKey;
  kid?: string;
  includeNonce?: boolean;
  nowMs?: number;
}

export async function createGoogleSigner() {
  const { publicKey, privateKey } = await generateKeyPair("RS256");
  const alternate = await generateKeyPair("RS256");
  const jwk = await exportJWK(publicKey);
  jwk.kid = "test-key";
  jwk.alg = "RS256";
  jwk.use = "sig";
  const jwks: JWTVerifyGetKey = createLocalJWKSet({ keys: [jwk] });

  async function sign(options: SignOptions = {}): Promise<string> {
    const now = Math.floor((options.nowMs ?? Date.now()) / 1000);
    const payload: Record<string, unknown> = {
      email: options.email ?? "user@example.com",
      email_verified: options.emailVerified ?? true,
      ...(options.azp === undefined ? {} : { azp: options.azp }),
    };
    if (options.includeNonce !== false) payload.nonce = options.nonce;

    const jwt = new SignJWT(payload)
      .setAudience(options.audience ?? "google-client-id")
      .setIssuer(options.issuer ?? "https://accounts.google.com")
      .setSubject(options.subject ?? "google-subject")
      .setIssuedAt(now + (options.issuedAtOffset ?? 0))
      .setExpirationTime(now + (options.expiresIn ?? 300))
      .setProtectedHeader({ alg: "RS256", kid: options.kid ?? "test-key" });
    return jwt.sign(options.privateKey ?? privateKey);
  }

  return { sign, jwks, alternatePrivateKey: alternate.privateKey };
}
