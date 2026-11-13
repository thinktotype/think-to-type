type LogValue = string | number | boolean | undefined;

/**
 * Security event logging helper. Callers must pass only non-sensitive fields
 * (provider, outcome, error code, hashed IP). Never pass tokens, authorization
 * codes, emails, names, or raw IP addresses.
 */
export function logAuthEvent(
  event: string,
  fields: Record<string, LogValue> = {},
  level: "info" | "warn" = "warn",
): void {
  const payload: Record<string, string | number | boolean> = {
    scope: "auth",
    event,
    timestamp: new Date().toISOString(),
  };
  for (const [key, value] of Object.entries(fields)) {
    if (value !== undefined) payload[key] = value;
  }
  const line = JSON.stringify(payload);
  if (level === "info") console.info(line);
  else console.warn(line);
}
