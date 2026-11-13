export const AUTH_PROVIDERS = ["google", "github"] as const;

export type AuthProvider = (typeof AUTH_PROVIDERS)[number];

export function parseAuthProvider(value: unknown): AuthProvider | null {
  return value === "google" || value === "github" ? value : null;
}

export interface AuthUser {
  id: string;
  name: string | null;
  username: string | null;
  email: string | null;
  image: string | null;
}
