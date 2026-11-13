import type { AuthEnv } from "@/lib/auth/env-core";

export const baseEnv: AuthEnv = {
  APP_ENV: "development",
  APP_ORIGIN: "http://localhost:3000",
  AUTH_SECRET: "test-secret-0123456789-0123456789-0123456789",
  GOOGLE_CLIENT_ID: "google-client-id",
  GOOGLE_CLIENT_SECRET: "google-client-secret",
  GITHUB_CLIENT_ID: "github-client-id",
  GITHUB_CLIENT_SECRET: "github-client-secret",
  TURNSTILE_SECRET_KEY: "",
};

export const productionEnv: AuthEnv = {
  ...baseEnv,
  APP_ENV: "production",
  APP_ORIGIN: "https://app.example.com",
};
