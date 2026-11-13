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
  if (!headers.has("origin") && init.method && !["GET", "HEAD", "OPTIONS"].includes(init.method.toUpperCase())) {
    headers.set("origin", new URL(baseUrl).origin);
  }
  if (cookies.size) headers.set("cookie", cookieHeader());
  const response = await fetch(new URL(path, baseUrl), { ...init, headers, redirect: "manual" });
  storeCookies(response);
  return response;
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function form(fields) {
  return {
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(fields),
  };
}

function sessionToken() {
  for (const [name, value] of cookies) {
    if (name === "ttt_session" || name === "__Host-ttt_session") return value;
  }
  return null;
}

const home = await request("/");
assert(home.ok, `Public page failed: ${home.status}`);
assert((await home.text()).includes("<html"), "Public page did not return rendered HTML.");
const reportOnly = home.headers.get("content-security-policy-report-only") ?? "";
assert(reportOnly.includes("default-src 'self'") && reportOnly.includes("challenges.cloudflare.com"), "CSP report-only header is missing required sources.");
assert(!reportOnly.includes("unsafe-inline") && !reportOnly.includes("unsafe-eval"), "CSP report-only policy contains an unsafe script/style exception.");
assert(!home.headers.has("content-security-policy"), "A blocking CSP was enabled before report-only validation.");
console.log("PASS public server-rendered page");
console.log("PASS restrictive CSP report-only response header");

const probe = await request("/api/staging/d1-probe", { method: "POST" });
if (!probe.ok) throw new Error(`D1 CRUD probe failed: ${probe.status} ${await probe.text()}`);
const probeResult = await probe.json();
assert(
  probeResult.ok &&
    probeResult.userCount >= 0 &&
    probeResult.operations.includes("raw-upsert") &&
    probeResult.operations.includes("provider-user-unique-race"),
  "D1/Prisma route returned an invalid result.",
);
console.log("PASS Worker D1 binding, Prisma CRUD, and atomic rate-limit upsert");

const anonymousSession = await request("/api/auth/session");
assert(anonymousSession.ok, `Session endpoint failed: ${anonymousSession.status}`);
assert(!(await anonymousSession.json()).user, "Anonymous session endpoint returned a user.");
console.log("PASS anonymous session endpoint");

const badStart = await request("/api/auth/start", {
  method: "POST",
  ...form({ provider: "discord" }),
});
assert(badStart.status === 303, `Unexpected start status: ${badStart.status}`);
assert(
  badStart.headers.get("location")?.includes("/login?error=invalid_request"),
  "Unknown provider did not fail closed.",
);

const noCreds = await request("/api/auth/start", {
  method: "POST",
  ...form({ provider: "google" }),
});
assert(noCreds.status === 303, `Unexpected start status: ${noCreds.status}`);
assert(
  noCreds.headers.get("location")?.includes("/login?error=unavailable"),
  "Missing provider credentials did not fail closed.",
);
console.log("PASS OAuth start validation fails closed");

const badCallback = await request(
  "/api/auth/google/callback?state=aaaaaaaaaaaaaaaaaaaaaaaa&code=bogus",
);
assert(badCallback.status === 303, `Unexpected callback status: ${badCallback.status}`);
assert(
  badCallback.headers.get("location")?.includes("/login?error=invalid_state"),
  "Invalid callback state was not rejected.",
);
console.log("PASS invalid state and missing state cookie rejected");

const fixture = await request("/api/staging/auth-fixture", { method: "POST" });
if (!fixture.ok) throw new Error(`Auth session fixture failed: ${fixture.status} ${await fixture.text()}`);
const token = sessionToken();
assert(token, "Opaque session cookie was not set.");
assert(/^[A-Za-z0-9_-]{43}$/.test(token), "Session cookie is not a 32-byte URL-safe random token.");

const session = await request("/api/auth/session");
assert(session.ok, `Session endpoint rejected the fixture: ${session.status}`);
const sessionValue = await session.json();
assert(sessionValue?.user?.id, "Session endpoint did not return the fixture user.");

const profile = await request("/api/user/profile");
if (!profile.ok) throw new Error(`Protected profile route rejected the session: ${profile.status} ${await profile.text()}`);
const profileResult = await profile.json();
assert(
  Array.isArray(profileResult.scores) && Array.isArray(profileResult.achievements),
  "Protected profile response was incomplete.",
);
assert(profileResult.page?.limit === 20 && typeof profileResult.summary?.totalScores === "number", "Profile pagination metadata is missing.");
const oversizedProfile = await request("/api/user/profile?limit=51");
assert(oversizedProfile.status === 400, `Profile accepted an oversized page: ${oversizedProfile.status}`);
console.log("PASS opaque session lookup and protected profile API");

const missingOriginScore = await fetch(new URL("/api/scores", baseUrl), {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({}),
});
assert(missingOriginScore.status === 403, `Score mutation accepted a missing Origin: ${missingOriginScore.status}`);
const missingOriginUsername = await fetch(new URL("/api/user/username", baseUrl), {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ username: "other_name" }),
});
assert(missingOriginUsername.status === 403, `Username mutation accepted a missing Origin: ${missingOriginUsername.status}`);

async function createChallenge() {
  const response = await request("/api/typing/challenges", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ mode: "english", durationSeconds: 15 }),
  });
  assert(response.ok, `Challenge creation failed: ${response.status} ${await response.text()}`);
  const challenge = await response.json();
  assert(/^[A-Za-z0-9_-]{43}$/.test(challenge.id) && challenge.prompt.length >= 475, "Challenge response was not server issued or bounded.");
  const start = await request(`/api/typing/challenges/${challenge.id}/start`, { method: "POST" });
  assert(start.ok, `Challenge start failed: ${start.status}`);
  return challenge;
}

const firstChallenge = await createChallenge();
await new Promise((resolve) => setTimeout(resolve, 3_100));
const resultText = firstChallenge.prompt.slice(0, 40);
const firstSubmission = {
  challengeId: firstChallenge.id,
  typedText: resultText,
  idempotencyKey: crypto.randomUUID(),
};
const alternateFixture = await fetch(new URL("/api/staging/auth-fixture?alternate=true", baseUrl), {
  method: "POST",
  headers: { origin: new URL(baseUrl).origin, "cf-connecting-ip": "127.0.0.1" },
  redirect: "manual",
});
assert(alternateFixture.ok, `Alternate local fixture failed: ${alternateFixture.status}`);
const alternateCookie = (alternateFixture.headers.getSetCookie?.() ?? [alternateFixture.headers.get("set-cookie")])
  .filter(Boolean)
  .map((value) => value.match(/(?:__Host-)?ttt_session=([^;]+)/)?.[1])
  .find(Boolean);
assert(alternateCookie, "Alternate local session cookie was not created.");
const crossUserScore = await fetch(new URL("/api/scores", baseUrl), {
  method: "POST",
  headers: {
    origin: new URL(baseUrl).origin,
    "cf-connecting-ip": "127.0.0.1",
    cookie: `${baseUrl.startsWith("https:") ? "__Host-ttt_session" : "ttt_session"}=${alternateCookie}`,
    "content-type": "application/json",
  },
  body: JSON.stringify(firstSubmission),
});
assert(crossUserScore.status === 404, `Another account was able to use the challenge: ${crossUserScore.status}`);
const forgedMetric = await request("/api/scores", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ ...firstSubmission, wpm: 300, accuracy: 100 }),
});
assert(forgedMetric.status === 400, `Score API accepted client-computed metrics: ${forgedMetric.status}`);
const concurrentResults = await Promise.all([
  request("/api/scores", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(firstSubmission) }),
  request("/api/scores", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(firstSubmission) }),
]);
assert(concurrentResults.every((response) => response.ok), `Concurrent identical challenge retries failed: ${concurrentResults.map((response) => response.status).join(",")}`);
const committedResult = await concurrentResults[0].json();
assert(committedResult.score?.accuracy === 100 && committedResult.score?.wpm <= 300, "Server-derived score values were invalid.");
const profileAfterScore = await request("/api/user/profile");
const scoreProfile = await profileAfterScore.json();
assert(scoreProfile.summary.verifiedScores === 1 && scoreProfile.achievements.length === 2, "A verified score did not award exactly the server-qualified achievements.");
const replay = await request("/api/scores", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(firstSubmission) });
assert(replay.ok && (await replay.json()).idempotent === true, "An identical idempotent retry was not handled safely.");
const profileAfterReplay = await request("/api/user/profile");
assert((await profileAfterReplay.json()).achievements.length === 2, "Replaying a score awarded a duplicate achievement.");
const alteredReplay = await request("/api/scores", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...firstSubmission, typedText: firstChallenge.prompt.slice(0, 39) + "x" }) });
assert(alteredReplay.status === 409, `A changed result reused an idempotency key: ${alteredReplay.status}`);
const leaderboard = await request("/api/scores?gameMode=easy");
assert(leaderboard.ok && (await leaderboard.json()).scores.length <= 50, "Public leaderboard response was not bounded.");
const badLeaderboard = await request("/api/scores?gameMode=not-a-mode");
assert(badLeaderboard.status === 400, `Leaderboard accepted an unknown mode: ${badLeaderboard.status}`);
const oversizedLeaderboard = await request("/api/scores?gameMode=easy&limit=51");
assert(oversizedLeaderboard.status === 400, `Leaderboard accepted an oversized limit: ${oversizedLeaderboard.status}`);
const errorChallenge = await createChallenge();
await new Promise((resolve) => setTimeout(resolve, 3_100));
const mistyped = `${errorChallenge.prompt[0] === "x" ? "y" : "x"}${errorChallenge.prompt.slice(1, 40)}`;
const errorResult = await request("/api/scores", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ challengeId: errorChallenge.id, typedText: mistyped, idempotencyKey: crypto.randomUUID() }),
});
assert(errorResult.ok, `A real mistyped result was rejected: ${errorResult.status}`);
const errorMetrics = (await errorResult.json()).score;
assert(errorMetrics.correctChars === 39 && errorMetrics.incorrectChars === 1 && errorMetrics.accuracy < 100, "Server score did not derive typing errors from issued challenge content.");
console.log("PASS D1 challenge ownership, server scoring, single-use replay, idempotency, and bounded leaderboard");

const crossOriginLogout = await request("/api/auth/logout", {
  method: "POST",
  headers: { origin: "https://evil.example" },
});
assert(crossOriginLogout.status === 403, `Cross-origin logout was not rejected: ${crossOriginLogout.status}`);

const logout = await request("/api/auth/logout", { method: "POST" });
assert(logout.ok, `Logout failed: ${logout.status}`);
assert(!sessionToken(), "The session cookie was not cleared on logout.");

const sessionAfterLogout = await request("/api/auth/session");
assert(sessionAfterLogout.ok, `Session endpoint failed after logout: ${sessionAfterLogout.status}`);
assert(!(await sessionAfterLogout.json())?.user, "The session remained readable after logout.");
const profileAfterLogout = await request("/api/user/profile");
assert(profileAfterLogout.status === 401, `Protected route accepted a revoked session: ${profileAfterLogout.status}`);
console.log("PASS logout revocation, cookie clearing, and CSRF rejection");

const expiredFixture = await request("/api/staging/auth-fixture?expired=true", { method: "POST" });
if (!expiredFixture.ok) {
  throw new Error(`Expired session fixture failed: ${expiredFixture.status} ${await expiredFixture.text()}`);
}
assert(sessionToken(), "Expired fixture cookie was not retained for the server-side expiry check.");
const expiredSession = await request("/api/auth/session");
assert(expiredSession.ok && !(await expiredSession.json())?.user, "The Worker accepted an expired session.");
const expiredProfile = await request("/api/user/profile");
assert(expiredProfile.status === 401, `Protected route accepted an expired session: ${expiredProfile.status}`);
console.log("PASS session expiration and expired-session authorization");

console.log("\nAll Worker smoke checks passed.");
