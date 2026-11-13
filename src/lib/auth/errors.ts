export type AuthErrorCode =
  | "invalid_request"
  | "invalid_origin"
  | "invalid_state"
  | "invalid_nonce"
  | "invalid_token"
  | "provider_error"
  | "account_conflict"
  | "provider_conflict"
  | "email_unverified"
  | "rate_limited"
  | "turnstile_failed"
  | "unauthorized"
  | "unavailable";

/**
 * Internal auth failure. The message is deliberately generic: callers must not
 * expose provider responses, tokens, codes, or whether an email is registered.
 */
export class AuthError extends Error {
  readonly code: AuthErrorCode;
  readonly status: number;
  readonly retryAfter?: number;

  constructor(code: AuthErrorCode, status: number, retryAfter?: number) {
    super(code);
    this.name = "AuthError";
    this.code = code;
    this.status = status;
    this.retryAfter = retryAfter;
  }
}

export class AuthConfigError extends AuthError {
  constructor() {
    super("unavailable", 503);
    this.name = "AuthConfigError";
  }
}

export function linkErrorMessage(code: string | undefined): string {
  switch (code) {
    case "turnstile_failed":
      return "Verification failed. Please complete the challenge and try again.";
    case "rate_limited":
      return "Too many attempts. Please wait a moment and try again.";
    case "invalid_state":
    case "invalid_nonce":
    case "invalid_token":
      return "That linking attempt expired or was already used. Please start again.";
    case "account_conflict":
      return "We could not complete that request. Sign in with a method already linked to your profile, then try again.";
    case "provider_conflict":
      return "That provider account cannot be linked to this profile.";
    case "email_unverified":
      return "The provider did not return a verified email address.";
    case "provider_error":
      return "The provider could not complete the request. Please try again.";
    case "unauthorized":
      return "Sign in before linking another provider.";
    default:
      return "Linking is temporarily unavailable. Please try again later.";
  }
}

export function loginErrorMessage(code: string | undefined): string {
  switch (code) {
    case "turnstile_failed":
      return "Verification failed. Please complete the challenge and try again.";
    case "rate_limited":
      return "Too many attempts. Please wait a moment and try again.";
    case "invalid_state":
    case "invalid_nonce":
    case "invalid_token":
      return "That sign-in attempt expired. Please start again.";
    case "account_conflict":
      return "We could not complete that sign-in. Sign in with a method already linked to your profile, then link this provider from your profile.";
    case "provider_conflict":
      return "That provider account cannot be used with this profile.";
    case "email_unverified":
      return "Your provider did not return a verified email address. Sign-in was not completed.";
    case "unauthorized":
      return "Sign in before continuing.";
    case "invalid_origin":
    case "invalid_request":
      return "The sign-in request was not valid. Please start again.";
    case "provider_error":
      return "The provider could not complete sign-in. Please try again.";
    default:
      return "Sign-in is temporarily unavailable. Please try again later.";
  }
}
