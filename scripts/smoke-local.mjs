const baseUrl = process.argv[2] ?? "http://localhost:3000";
const pages = [
  "/",
  "/practice",
  "/learn",
  "/learn/home-row-anchors",
  "/games",
  "/games/typing-ninja",
  "/games/word-race",
  "/games/asteroid-defense",
  "/games/word-puzzle",
  "/games/number-game",
  "/profile",
  "/leaderboard",
];

for (const path of pages) {
  const response = await fetch(new URL(path, baseUrl));
  if (!response.ok) throw new Error(`${path} returned ${response.status}`);
  console.log(`PASS ${path}`);
}

const missingPage = await fetch(new URL("/this-route-should-not-exist-404-check", baseUrl));
const missingPageHtml = await missingPage.text();
if (missingPage.status !== 404 || !missingPageHtml.includes("This key didn’t open a page.")) {
  throw new Error(`The branded 404 page did not return correctly (${missingPage.status}).`);
}
if (!/<meta[^>]*name="robots"[^>]*content="noindex"/.test(missingPageHtml)) {
  throw new Error("The 404 response is missing its noindex metadata.");
}
console.log("PASS branded, noindex 404 response");

for (const path of [
  "/.git/config",
  "/git/config",
  "/.env.local",
  "/admin/login",
  "/api/admin/users",
  "/wp-admin/install.php",
  "/phpmyadmin/index.php",
  "/wrangler.production.jsonc",
  "/backup/database.sqlite",
]) {
  const response = await fetch(new URL(path, baseUrl), { redirect: "manual" });
  const body = await response.text();
  if (response.status !== 404 || body !== "Not Found") {
    throw new Error(`Sensitive probe path did not return the generic 404 response (${response.status}).`);
  }
  if (!response.headers.get("cache-control")?.includes("no-store")) {
    throw new Error("Sensitive probe response was not marked no-store.");
  }
}
console.log("PASS repository, configuration, and admin probe paths return generic 404s");

const home = await fetch(new URL("/", baseUrl));
const html = await home.text();
const scriptPath = html.match(/<script[^>]+src="([^"]*\/_next\/static\/[^\"]+\.js)"/)?.[1];
if (!scriptPath) throw new Error("The home page did not reference a Next.js client bundle.");
const script = await fetch(new URL(scriptPath, baseUrl));
if (!script.ok || !script.headers.get("content-type")?.includes("javascript")) {
  throw new Error(`The Next.js client bundle did not load (${script.status}).`);
}
console.log("PASS Next.js client bundle is served");

const localOnlyProbe = await fetch(new URL("/api/staging/d1-probe", baseUrl), { method: "POST" });
if (localOnlyProbe.status !== 404) {
  throw new Error(`The D1 diagnostic route must be hidden outside its local Worker config (${localOnlyProbe.status}).`);
}
console.log("PASS D1 diagnostic is disabled in ordinary local development");
