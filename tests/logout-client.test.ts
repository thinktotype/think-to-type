import { describe, expect, it, vi } from "vitest";
import { requestLogout } from "@/lib/auth/logout-client";

describe("logout client behavior", () => {
  it("reports success only for a successful server response", async () => {
    const fetcher = vi.fn(async () => new Response(null, { status: 204 }));
    await expect(requestLogout(fetcher)).resolves.toEqual({ ok: true });
    expect(fetcher).toHaveBeenCalledOnce();
  });

  it.each([429, 503])("does not report logout success for HTTP %s", async (status) => {
    await expect(requestLogout(async () => new Response(null, { status }))).resolves.toMatchObject({ ok: false, message: expect.any(String) });
  });

  it("returns a retryable network error", async () => {
    const fetcher = vi.fn(async () => { throw new TypeError("network failure"); });
    const first = await requestLogout(fetcher);
    const second = await requestLogout(async () => new Response(null, { status: 204 }));
    expect(first).toMatchObject({ ok: false, message: expect.stringContaining("network error") });
    expect(second).toEqual({ ok: true });
  });
});
