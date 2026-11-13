import type { RateLimitBinding } from "@/lib/auth/env-core";
import type { PrismaD1 } from "@prisma/adapter-d1";

declare global {
  interface CloudflareEnv {
    DB: ConstructorParameters<typeof PrismaD1>[0];
    STAGING_D1_PROBE_ENABLED?: string;
    STAGING_AUTH_FIXTURE_ENABLED?: string;
    APP_ENV?: string;
    APP_ORIGIN?: string;
    AUTH_SECRET?: string;
    GOOGLE_CLIENT_ID?: string;
    GOOGLE_CLIENT_SECRET?: string;
    GITHUB_CLIENT_ID?: string;
    GITHUB_CLIENT_SECRET?: string;
    TURNSTILE_SITE_KEY?: string;
    TURNSTILE_SECRET_KEY?: string;
    AUTH_RATE_LIMITER?: RateLimitBinding;
    AUTH_INIT_LIMIT?: string;
    AUTH_INIT_WINDOW?: string;
    AUTH_CALLBACK_LIMIT?: string;
    AUTH_CALLBACK_WINDOW?: string;
    AUTH_CREATE_LIMIT?: string;
    AUTH_CREATE_WINDOW?: string;
    AUTH_USERNAME_LIMIT?: string;
    AUTH_USERNAME_WINDOW?: string;
    AUTH_SESSION_LIMIT?: string;
    AUTH_SESSION_WINDOW?: string;
    AUTH_LOGOUT_LIMIT?: string;
    AUTH_LOGOUT_WINDOW?: string;
    AUTH_CHALLENGE_LIMIT?: string;
    AUTH_CHALLENGE_WINDOW?: string;
    AUTH_SCORE_LIMIT?: string;
    AUTH_SCORE_WINDOW?: string;
    AUTH_PROFILE_LIMIT?: string;
    AUTH_PROFILE_WINDOW?: string;
    AUTH_LEADERBOARD_LIMIT?: string;
    AUTH_LEADERBOARD_WINDOW?: string;
  }
}

export {};
