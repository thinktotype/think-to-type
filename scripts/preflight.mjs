#!/usr/bin/env node
/**
 * Deployment preflight for Think to Type v2 (Cloudflare Pages + Pages Functions + D1).
 *
 * Usage:
 *   node scripts/preflight.mjs --env dev
 *   node scripts/preflight.mjs --env staging
 *   node scripts/preflight.mjs --env production
 *
 * Optional flags (never used by CI deploy steps):
 *   --skip-build     validate config before running `npm run build`
 *   --skip-secrets   skip `wrangler pages secret list` (local/offline checks only)
 *   --first-deploy   allow first deployment before secrets exist
 *
 * Production additionally requires:
 *   CONFIRM_PRODUCTION=think-to-type-production
 */

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const CONFIGS = {
  dev: "wrangler.dev.jsonc",
  staging: "wrangler.staging.jsonc",
  production: "wrangler.production.jsonc",
};
const PAGES_PROJECTS = {
  staging: "think-to-type-staging",
  production: "think-to-type",
};
const REQUIRED_SECRETS = [
  "AUTH_SECRET",
  "GOOGLE_CLIENT_ID",
  "GOOGLE_CLIENT_SECRET",
  "GITHUB_CLIENT_ID",
  "GITHUB_CLIENT_SECRET",
  "TURNSTILE_SECRET_KEY",
];
const REQUIRED_VARS = ["APP_ENV", "APP_ORIGIN", "TURNSTILE_SITE_KEY"];
const PLACEHOLDER = /REPLACE_WITH|your-database-id|example\.com|changeme|todo/i;

const args = process.argv.slice(2);
const envIndex = args.indexOf("--env");
const env = envIndex >= 0 ? args[envIndex + 1] : undefined;
const skipBuild = args.includes("--skip-build");
const skipSecrets = args.includes("--skip-secrets");
const firstDeploy = args.includes("--first-deploy");

const errors = [];
const notes = [];

function ok(message) {
  console.log(`  [ok] ${message}`);
}
function warn(message) {
  console.log(`  [warn] ${message}`);
}
function fail(message) {
  errors.push(message);
  console.log(`  [fail] ${message}`);
}

function stripJsonc(input) {
  let out = "";
  let inString = false;
  let inLineComment = false;
  let inBlockComment = false;
  let escaped = false;

  for (let i = 0; i < input.length; i += 1) {
    const char = input[i];
    const next = input[i + 1];

    if (inLineComment) {
      if (char === "\n") {
        inLineComment = false;
        out += char;
      }
      continue;
    }
    if (inBlockComment) {
      if (char === "*" && next === "/") {
        inBlockComment = false;
        i += 1;
      }
      continue;
    }
    if (inString) {
      out += char;
      if (escaped) escaped = false;
      else if (char === "\\") escaped = true;
      else if (char === '"') inString = false;
      continue;
    }
    if (char === '"') {
      inString = true;
      out += char;
      continue;
    }
    if (char === "/" && next === "/") {
      inLineComment = true;
      i += 1;
      continue;
    }
    if (char === "/" && next === "*") {
      inBlockComment = true;
      i += 1;
      continue;
    }
    out += char;
  }

  let cleaned = "";
  inString = false;
  escaped = false;
  for (let i = 0; i < out.length; i += 1) {
    const char = out[i];
    if (inString) {
      cleaned += char;
      if (escaped) escaped = false;
      else if (char === "\\") escaped = true;
      else if (char === '"') inString = false;
      continue;
    }
    if (char === '"') {
      inString = true;
      cleaned += char;
      continue;
    }
    if (char === ",") {
      let j = i + 1;
      while (j < out.length && /\s/.test(out[j])) j += 1;
      if (out[j] === "}" || out[j] === "]") continue;
    }
    cleaned += char;
  }
  return cleaned;
}

function loadConfig(relativePath) {
  const fullPath = path.join(ROOT, relativePath);
  if (!fs.existsSync(fullPath)) {
    fail(`missing ${relativePath}; copy ${relativePath}.example and fill it in`);
    return null;
  }
  try {
    return JSON.parse(stripJsonc(fs.readFileSync(fullPath, "utf8")));
  } catch (error) {
    fail(`could not parse ${relativePath}: ${error instanceof Error ? error.message : String(error)}`);
    return null;
  }
}

function listFiles(dir, depth = 0) {
  if (!fs.existsSync(dir) || depth > 8) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...listFiles(fullPath, depth + 1));
    else files.push(fullPath);
  }
  return files;
}

function checkPagesRoutes(routesPath, label) {
  if (!fs.existsSync(routesPath)) {
    fail(`missing ${label}; static pages require explicit _routes.json routing`);
    return;
  }
  try {
    const routes = JSON.parse(fs.readFileSync(routesPath, "utf8"));
    const include = Array.isArray(routes.include) ? routes.include : [];
    const exclude = Array.isArray(routes.exclude) ? routes.exclude : [];
    if (routes.version !== 1) fail(`${label} must specify version: 1`);
    if (include.length + exclude.length > 100) {
      fail(`${label} exceeds Cloudflare Pages' 100-rule limit`);
    }
    if (include.includes("/*")) {
      fail(`${label} must not include "/*"; normal page views should stay pure static assets`);
    }
    for (const required of ["/api/*", "/.git*", "/.env*", "/wp-admin*"]) {
      if (!include.includes(required)) {
        fail(`${label} is missing required route rule ${required}`);
      }
    }
    ok(`${label} scopes Functions strictly to API and sensitive probe paths`);
  } catch (error) {
    fail(`invalid ${label}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

function checkBuildArtifacts(outputDir) {
  const absDir = path.join(ROOT, outputDir);
  if (!fs.existsSync(absDir)) {
    fail(`Pages build directory ${outputDir} is missing; run \`npm run build\` first`);
    return;
  }
  if (!fs.existsSync(path.join(absDir, "index.html"))) {
    fail(`${outputDir}/index.html is missing; run \`npm run build\` first`);
  } else {
    ok(`${outputDir}/index.html present`);
  }

  checkPagesRoutes(path.join(absDir, "_routes.json"), `${outputDir}/_routes.json`);

  const headersPath = path.join(absDir, "_headers");
  if (!fs.existsSync(headersPath)) {
    fail(`${outputDir}/_headers is missing`);
  } else {
    const headersText = fs.readFileSync(headersPath, "utf8");
    if (!headersText.includes("Content-Security-Policy-Report-Only")) {
      fail(`${outputDir}/_headers is missing Content-Security-Policy-Report-Only`);
    } else {
      ok(`${outputDir}/_headers defines baseline security and CSP headers`);
    }
  }

  const assets = listFiles(absDir);
  if (assets.length < 5) {
    fail(`${outputDir} contains only ${assets.length} files; the Vite build looks incomplete`);
    return;
  }
  ok(`static build output present (${assets.length} files in ${outputDir})`);

  const forbiddenRoots = new Set([
    "git", ".git", ".hg", ".svn", ".env", "env", ".dev.vars", ".wrangler",
    "admin", "administrator", "wp-admin", "wp-login.php", "phpmyadmin", "adminer", "pma",
    "server-status", "actuator", "debug", "console", "cgi-bin",
  ]);
  const forbiddenFiles = new Set([
    ".gitignore", ".gitattributes", ".npmrc", "package.json", "package-lock.json", "pnpm-lock.yaml",
    "yarn.lock", "bun.lockb", "tsconfig.json", "vite.config.ts", "readme.md", "wp-config.php",
    "xmlrpc.php", "admin.php", "adminer.php", "administrator.php",
  ]);
  const forbiddenExtensions = [".db", ".sqlite", ".sqlite3", ".sql", ".pem", ".key", ".p12", ".pfx", ".bak", ".backup", ".orig"];
  const forbidden = assets.filter((file) => {
    const relative = path.relative(absDir, file);
    const segments = relative.split(path.sep).map((segment) => segment.toLowerCase());
    const base = segments.at(-1) ?? "";
    return (
      segments.some((segment) => segment.startsWith(".env") || segment.startsWith(".dev.vars")) ||
      segments.some((segment) => [".git", ".hg", ".svn"].includes(segment)) ||
      forbiddenRoots.has(segments[0] ?? "") ||
      forbiddenFiles.has(base) ||
      /^wrangler(?:\.[a-z0-9_-]+)?\.jsonc?$/.test(base) ||
      forbiddenExtensions.some((extension) => base.endsWith(extension))
    );
  });
  if (forbidden.length > 0) {
    fail(`${forbidden.length} sensitive or blocked-path asset(s) found inside ${outputDir}`);
  } else {
    ok(`${outputDir} contains no secrets, repository metadata, config, or backup files`);
  }
}

function checkD1(config, expectedName) {
  const databases = Array.isArray(config.d1_databases) ? config.d1_databases : [];
  const binding = databases.find((database) => database.binding === "DB");
  if (!binding) {
    fail("no D1 binding named DB");
    return;
  }
  ok(`D1 binding DB -> ${binding.database_name ?? "(missing name)"}`);

  if (binding.database_name !== expectedName) {
    fail(`D1 database_name must be ${expectedName}, found ${binding.database_name ?? "(missing)"}`);
  }
  if (!binding.database_id || typeof binding.database_id !== "string") {
    fail("D1 database_id is missing");
  } else if (expectedName !== "think-to-type-staging-local" && PLACEHOLDER.test(binding.database_id)) {
    fail("D1 database_id still contains a placeholder");
  } else if (expectedName === "think-to-type-staging-local" && !binding.database_id.startsWith("local-only-")) {
    fail("the local config must use a local-only D1 database_id");
  }
  if (!binding.migrations_dir || !fs.existsSync(path.join(ROOT, binding.migrations_dir))) {
    fail("D1 migrations_dir is missing or does not exist");
  }
}

function checkRateLimits(config, envName) {
  const bindings = Array.isArray(config.ratelimits) ? config.ratelimits : [];
  const binding = bindings.find((entry) => entry.name === "AUTH_RATE_LIMITER");
  if (!binding) {
    fail("no rate limit binding named AUTH_RATE_LIMITER");
    return;
  }
  if (
    typeof binding.namespace_id !== "string" ||
    !/^[A-Za-z0-9_-]{1,32}$/.test(binding.namespace_id)
  ) {
    fail("AUTH_RATE_LIMITER.namespace_id must be a 1-32 character string");
  } else if (envName !== "dev" && PLACEHOLDER.test(binding.namespace_id)) {
    fail("AUTH_RATE_LIMITER.namespace_id still contains a placeholder");
  }
  if (!binding.simple || typeof binding.simple !== "object") {
    fail("AUTH_RATE_LIMITER.simple configuration is missing");
    return;
  }
  if (!Number.isInteger(binding.simple.limit) || binding.simple.limit < 1 || binding.simple.limit > 10_000) {
    fail("AUTH_RATE_LIMITER.simple.limit must be an integer between 1 and 10000");
  }
  if (![10, 60].includes(binding.simple.period)) {
    fail("AUTH_RATE_LIMITER.simple.period must be 10 or 60 seconds");
  }
  ok(`rate limit binding AUTH_RATE_LIMITER (${binding.simple.limit}/${binding.simple.period}s)`);
}

function checkVars(config, required) {
  const vars = config.vars && typeof config.vars === "object" ? config.vars : {};
  for (const forbiddenVar of ["NETLIFY", "CONTEXT", "VERCEL", "VERCEL_ENV"]) {
    if (forbiddenVar in vars) {
      fail(`vars.${forbiddenVar} must not be set in Cloudflare Pages configs`);
    }
  }
  const secretLike = Object.entries(vars).filter(([key, value]) => {
    if (!/SECRET|PASSWORD|PRIVATE|CLIENT_SECRET|API_KEY|TOKEN/i.test(key)) return false;
    if (key === "TURNSTILE_SITE_KEY") return false;
    return typeof value === "string" && value.length > 0;
  });
  if (secretLike.length > 0) {
    fail(`secret-like values must not be stored in vars: ${secretLike.map(([key]) => key).join(", ")}`);
  } else {
    ok("no secret-like values in vars");
  }

  for (const key of required) {
    const value = vars[key];
    if (typeof value !== "string" || value.length === 0) {
      fail(`missing vars.${key}`);
    } else if (PLACEHOLDER.test(value)) {
      fail(`vars.${key} still contains a placeholder`);
    }
  }

  const serialized = JSON.stringify(config);
  for (const pattern of ["GOCSPX-", "ghp_", "github_pat_", "-----BEGIN "]) {
    if (serialized.includes(pattern)) {
      fail("configuration appears to contain a provider secret; move it to a Pages secret");
      break;
    }
  }
}

function listPagesSecrets(projectName) {
  const commandArgs = ["wrangler", "pages", "secret", "list", "--project-name", projectName];
  const localWranglerAuth = path.join(ROOT, ".wrangler-config", ".wrangler", "config", "default.toml");
  const childEnv = fs.existsSync(localWranglerAuth)
    ? { ...process.env, XDG_CONFIG_HOME: path.join(ROOT, ".wrangler-config") }
    : process.env;
  try {
    const output = execFileSync("npx", commandArgs, {
      cwd: ROOT,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      shell: process.platform === "win32",
      env: childEnv,
      timeout: 120_000,
    });
    const names = new Set();
    for (const secret of REQUIRED_SECRETS) {
      if (output.includes(secret)) names.add(secret);
    }
    return names;
  } catch (error) {
    const stderr = error && typeof error === "object" && "stderr" in error ? String(error.stderr) : "";
    const firstLine = stderr.split(/\r?\n/).find((line) => line.trim().length > 0) ?? "unknown error";
    fail(`could not read Pages secrets (${firstLine}); run \`wrangler login\` or use --skip-secrets for offline checks`);
    return null;
  }
}

function checkSecrets(projectName) {
  if (skipSecrets || firstDeploy) {
    warn(`Pages secret check skipped${firstDeploy ? " (first deploy)" : ""}`);
    return;
  }
  const names = listPagesSecrets(projectName);
  if (!names) return;
  const missing = REQUIRED_SECRETS.filter((name) => !names.has(name));
  if (missing.length > 0) {
    fail(`missing Pages secrets on ${projectName}: ${missing.join(", ")}`);
  } else {
    ok(`Pages secrets present on ${projectName} (${REQUIRED_SECRETS.length}/${REQUIRED_SECRETS.length})`);
  }
}

function checkLocalFixtureFlagsDisabled(config) {
  for (const key of ["STAGING_AUTH_FIXTURE_ENABLED", "STAGING_D1_PROBE_ENABLED"]) {
    if (config.vars?.[key] === "true") fail(`${key} must not be enabled outside local development`);
  }
  ok("local authentication fixture and D1 probe are disabled");
}

function main() {
  if (!env || !(env in CONFIGS)) {
    console.error("Usage: node scripts/preflight.mjs --env dev|staging|production [--skip-build] [--skip-secrets] [--first-deploy]");
    process.exit(2);
  }

  const configPath = CONFIGS[env];
  console.log(`\nPreflight: ${env} (${configPath})`);

  if (!fs.existsSync(path.join(ROOT, "functions"))) {
    fail("functions/ directory is missing");
  } else {
    ok("functions/ directory present");
  }

  const config = loadConfig(configPath);
  if (!config) {
    console.log("\nFAIL");
    process.exit(1);
  }
  ok("configuration loaded");

  if (!config.name || typeof config.name !== "string") fail("Pages project name is missing");
  if (config.pages_build_output_dir !== "dist") {
    fail(`pages_build_output_dir must be "dist", found ${String(config.pages_build_output_dir)}`);
  }

  if (env === "dev") {
    if (!String(config.name).includes("local")) fail("dev config name must contain 'local'");
    if (config.vars?.APP_ENV !== "development") fail("dev vars.APP_ENV must be 'development'");
    checkD1(config, "think-to-type-staging-local");
    checkPagesRoutes(path.join(ROOT, "public", "_routes.json"), "public/_routes.json");
    checkRateLimits(config, "dev");
    if (!skipBuild) checkBuildArtifacts(config.pages_build_output_dir);
    else warn("build artifact check skipped");
  }

  if (env === "staging") {
    if (config.name !== "think-to-type-staging") fail("staging project name must be think-to-type-staging");
    if (config.vars?.APP_ENV !== "staging") fail("staging vars.APP_ENV must be 'staging'");
    if (!String(config.vars?.APP_ORIGIN ?? "").startsWith("https://")) fail("staging vars.APP_ORIGIN must be https");
    checkD1(config, "think-to-type-staging");
    checkPagesRoutes(path.join(ROOT, "public", "_routes.json"), "public/_routes.json");
    checkRateLimits(config, "staging");
    checkLocalFixtureFlagsDisabled(config);
    checkVars(config, REQUIRED_VARS);
    if (!skipBuild) checkBuildArtifacts(config.pages_build_output_dir);
    else warn("build artifact check skipped");
    checkSecrets(PAGES_PROJECTS.staging);
  }

  if (env === "production") {
    if (config.name !== "think-to-type") fail("production project name must be think-to-type");
    if (config.vars?.APP_ENV !== "production") fail("production vars.APP_ENV must be 'production'");
    if (!String(config.vars?.APP_ORIGIN ?? "").startsWith("https://")) fail("production vars.APP_ORIGIN must be https");
    if (process.env.CONFIRM_PRODUCTION !== "think-to-type-production") {
      fail("set CONFIRM_PRODUCTION=think-to-type-production to authorize a production preflight");
    }
    checkD1(config, "think-to-type-production");
    checkPagesRoutes(path.join(ROOT, "public", "_routes.json"), "public/_routes.json");
    checkRateLimits(config, "production");
    checkLocalFixtureFlagsDisabled(config);
    checkVars(config, REQUIRED_VARS);
    if (!skipBuild) checkBuildArtifacts(config.pages_build_output_dir);
    else warn("build artifact check skipped");
    checkSecrets(PAGES_PROJECTS.production);
  }

  if (notes.length > 0) {
    console.log("");
    for (const note of notes) console.log(`  [note] ${note}`);
  }

  if (errors.length > 0) {
    console.log(`\nFAIL (${errors.length} blocking issue${errors.length === 1 ? "" : "s"})`);
    process.exit(1);
  }
  console.log("\nPASS");
}

main();
