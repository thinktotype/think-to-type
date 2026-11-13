import type { PrismaD1 } from "@prisma/adapter-d1";

declare global {
  interface CloudflareEnv {
    DB: ConstructorParameters<typeof PrismaD1>[0];
    STAGING_D1_PROBE_ENABLED?: string;
    STAGING_AUTH_FIXTURE_ENABLED?: string;
    AUTH_SECRET?: string;
    AUTH_TRUST_HOST?: string;
    AUTH_GOOGLE_ID?: string;
    AUTH_GOOGLE_SECRET?: string;
    AUTH_GITHUB_ID?: string;
    AUTH_GITHUB_SECRET?: string;
    AUTH_DISCORD_ID?: string;
    AUTH_DISCORD_SECRET?: string;
  }
}

export {};
