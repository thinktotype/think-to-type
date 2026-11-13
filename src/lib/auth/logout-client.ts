export type LogoutRequestResult = { ok: true } | { ok: false; message: string };

export async function requestLogout(fetchImpl: typeof fetch = fetch): Promise<LogoutRequestResult> {
  try {
    const response = await fetchImpl("/api/auth/logout", { method: "POST" });
    if (response.ok) return { ok: true };
    if (response.status === 429 || response.status === 503) {
      return { ok: false, message: "Sign out is temporarily unavailable. Please try again shortly." };
    }
    return { ok: false, message: "We could not sign you out. Please try again." };
  } catch {
    return { ok: false, message: "A network error prevented sign out. Check your connection and try again." };
  }
}
