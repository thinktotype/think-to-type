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
