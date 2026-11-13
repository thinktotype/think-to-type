const baseUrl = process.env.WORKER_BASE_URL ?? process.argv[2] ?? "http://localhost:8787";
const cookies = new Map();

function storeCookies(response) {
  const values = response.headers.getSetCookie?.() ?? [response.headers.get("set-cookie")];
  for (const value of values.filter(Boolean)) {
    const [pair, ...attributes] = value.split(";");
    const separator = pair.indexOf("=");
    if (separator < 1) continue;
    const name = pair.slice(0, separator).trim();
    const expired = attributes.some((attribute) => /^\s*max-age=0\s*$/i.test(attribute));
    if (expired) cookies.delete(name);
    else cookies.set(name, pair.slice(separator + 1).trim());
  }
}

function cookieHeader() {
  return [...cookies].map(([name, value]) => `${name}=${value}`).join("; ");
}

async function request(path, init = {}) {
  const headers = new Headers(init.headers);
  if (cookies.size) headers.set("cookie", cookieHeader());
  const response = await fetch(new URL(path, baseUrl), { ...init, headers, redirect: "manual" });
  storeCookies(response);
  return response;
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const home = await request("/");
assert(home.ok, `Public page failed: ${home.status}`);
assert((await home.text()).includes("<html"), "Public page did not return rendered HTML.");
console.log("PASS public server-rendered page");

const probe = await request("/api/staging/d1-probe", { method: "POST" });
if (!probe.ok) throw new Error(`D1 CRUD probe failed: ${probe.status} ${await probe.text()}`);
const probeResult = await probe.json();
assert(probeResult.ok && probeResult.userCount >= 0, "D1/Prisma route returned an invalid result.");
console.log("PASS Worker D1 binding and Prisma create/read/update/delete/query");

const fixture = await request("/api/staging/auth-fixture", { method: "POST" });
if (!fixture.ok) throw new Error(`Auth session fixture failed: ${fixture.status} ${await fixture.text()}`);
assert(cookies.has("authjs.session-token") || cookies.has("__Secure-authjs.session-token"), "Auth.js session cookie was not set.");

const profile = await request("/api/user/profile");
if (!profile.ok) throw new Error(`Protected profile route rejected the session: ${profile.status} ${await profile.text()}`);
const profileResult = await profile.json();
assert(Array.isArray(profileResult.scores) && Array.isArray(profileResult.achievements), "Protected profile response was incomplete.");
console.log("PASS Auth.js session lookup and protected profile API");

const csrfResponse = await request("/api/auth/csrf");
assert(csrfResponse.ok, `Auth.js CSRF endpoint failed: ${csrfResponse.status}`);
const { csrfToken } = await csrfResponse.json();
assert(typeof csrfToken === "string", "Auth.js did not return a CSRF token.");

const signout = await request("/api/auth/signout", {
  method: "POST",
  headers: { "content-type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams({ csrfToken, callbackUrl: "/" }),
});
assert(signout.status < 400, `Auth.js logout failed: ${signout.status}`);

const sessionAfterLogout = await request("/api/auth/session");
assert(sessionAfterLogout.ok, `Auth.js session endpoint failed after logout: ${sessionAfterLogout.status}`);
const sessionValue = await sessionAfterLogout.json();
assert(!sessionValue?.user, "The session remained readable after logout.");
console.log("PASS Auth.js logout and session invalidation");

const expiredFixture = await request("/api/staging/auth-fixture?expired=true", { method: "POST" });
if (!expiredFixture.ok) throw new Error(`Expired session fixture failed: ${expiredFixture.status}`);
const expiredSession = await request("/api/auth/session");
assert(expiredSession.ok && !(await expiredSession.json())?.user, "Auth.js accepted an expired database session.");
const expiredProfile = await request("/api/user/profile");
assert(expiredProfile.status === 401, `Protected route accepted an expired session: ${expiredProfile.status}`);
console.log("PASS session expiration and expired-session authorization");
