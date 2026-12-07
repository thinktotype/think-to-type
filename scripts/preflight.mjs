#!/usr/bin/env node
/**
 * Deployment preflight for the Cloudflare-only Think to Type deployment.
 *
 * Usage:
 *   node scripts/preflight.mjs --env dev
 *   node scripts/preflight.mjs --env staging
 *   node scripts/preflight.mjs --env production
 *
 * Optional flags (never used by the deploy scripts):
 *   --skip-build     validate configuration before running the OpenNext build
 *   --skip-secrets   skip `wrangler secret list` (local/offline checks only)
 *   --first-deploy   allow a first production deploy before secrets exist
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
    const raw = fs.readFileSync(fullPath, "utf8");
    return JSON.parse(stripJsonc(raw));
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

function checkBuildArtifacts(mainPath) {
  const absoluteMain = path.join(ROOT, mainPath);
  if (!fs.existsSync(absoluteMain)) {
    fail(`Worker entry ${mainPath} is missing; run the OpenNext build first`);
  } else {
    ok(`Worker entry ${mainPath}`);
  }

  const assetsDir = path.join(ROOT, ".open-next", "assets");
  if (!fs.existsSync(assetsDir)) {
    fail(".open-next/assets is missing; run the OpenNext build first");
    return;
  }
  const assets = listFiles(assetsDir);
  if (assets.length < 10) {
    fail(`.open-next/assets contains only ${assets.length} files; the build looks incomplete`);
    return;
  }
  ok(`static assets present (${assets.length} files)`);

  const forbiddenRoots = new Set([
    "git", ".git", ".hg", ".svn", ".env", "env", ".dev.vars", ".next", ".open-next", ".wrangler",
    "admin", "administrator", "wp-admin", "wp-login.php", "phpmyadmin", "adminer", "pma",
    "server-status", "actuator", "debug", "console", "cgi-bin",
  ]);
  const forbiddenFiles = new Set([
    ".gitignore", ".gitattributes", ".npmrc", "package.json", "package-lock.json", "pnpm-lock.yaml",
    "yarn.lock", "bun.lockb", "tsconfig.json", "next.config.js", "next.config.mjs", "next.config.ts",
    "open-next.config.js", "open-next.config.ts", "readme.md", "agents.md", "claude.md", "wp-config.php",
    "xmlrpc.php", "admin.php", "adminer.php", "administrator.php",
  ]);
  const forbiddenExtensions = [".db", ".sqlite", ".sqlite3", ".sql", ".pem", ".key", ".p12", ".pfx", ".bak", ".backup", ".orig"];
  const forbidden = assets.filter((file) => {
    const relative = path.relative(assetsDir, file);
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
    fail(`${forbidden.length} sensitive or blocked-path asset(s) would be published; inspect the local asset output before publishing`);
  } else {
    ok("asset directory contains no repository metadata, environment files, database backups, admin paths, or project configuration");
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
  if (!binding.migrations_dir) {
    fail("D1 migrations_dir is missing");
  }
}

function checkSensitiveAssetRouting(config) {
  const assets = config.assets && typeof config.assets === "object" ? config.assets : {};
  const rules = Array.isArray(assets.run_worker_first) ? assets.run_worker_first : [];
  const requiredRules = ["/.git*", "/git*", "/.env*", "/admin*", "/wp-admin*", "/phpmyadmin*", "/.wrangler*"];
  const missing = requiredRules.filter((rule) => !rules.includes(rule));
  if (missing.length > 0) fail("Worker-first asset routing is missing required sensitive-path rules");
  if (rules.some((rule) => typeof rule === "string" && rule.startsWith("!"))) {
    fail("negative Worker-first asset exceptions are not allowed for protected paths");
  }
  if (assets.html_handling !== "none" || assets.not_found_handling !== "none") {
    fail("sensitive-path Worker-first routing requires html_handling and not_found_handling to be none");
  }
  if (missing.length === 0 && assets.html_handling === "none" && assets.not_found_handling === "none") {
    ok("sensitive asset paths run through the Worker before static assets");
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
  ok(
    `rate limit binding AUTH_RATE_LIMITER (${binding.simple.limit}/${binding.simple.period}s)`,
  );
}

function checkVars(config, required) {
  const vars = config.vars && typeof config.vars === "object" ? config.vars : {};
  for (const forbiddenVar of ["NETLIFY", "CONTEXT", "VERCEL", "VERCEL_ENV"]) {
    if (forbiddenVar in vars) {
      fail(`vars.${forbiddenVar} must not be set in Cloudflare Worker configs`);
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
      fail("configuration appears to contain a provider secret; move it to a Worker secret");
      break;
    }
  }
}

function listWorkerSecrets(configPath) {
  const command = "npx";
  const commandArgs = ["wrangler", "secret", "list", "--format", "json", "--config", configPath];
  try {
    const output = execFileSync(command, commandArgs, {
      cwd: ROOT,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      shell: process.platform === "win32",
      timeout: 120_000,
    });
    const parsed = JSON.parse(output);
    return new Set(Array.isArray(parsed) ? parsed.map((entry) => entry.name) : []);
  } catch (error) {
    const stderr = error && typeof error === "object" && "stderr" in error ? String(error.stderr) : "";
    const firstLine = stderr.split(/\r?\n/).find((line) => line.trim().length > 0) ?? "unknown error";
    fail(`could not read Worker secrets (${firstLine}); run \`wrangler login\` or use --skip-secrets for a local check`);
    return null;
  }
}

function checkSecrets(configPath) {
  if (skipSecrets || firstDeploy) {
    warn(`Worker secret check skipped${firstDeploy ? " (first deploy)" : ""}`);
    return;
  }
  const names = listWorkerSecrets(configPath);
  if (!names) return;
  const missing = REQUIRED_SECRETS.filter((name) => !names.has(name));
  if (missing.length > 0) {
    fail(`missing Worker secrets: ${missing.join(", ")}`);
  } else {
    ok(`Worker secrets present (${REQUIRED_SECRETS.length}/${REQUIRED_SECRETS.length})`);
  }
}

function checkLocalFixtureFlagsDisabled(config) {
  for (const key of ["STAGING_AUTH_FIXTURE_ENABLED", "STAGING_D1_PROBE_ENABLED"]) {
    if (config.vars?.[key] === "true") fail(`${key} must not be enabled outside the local development Worker`);
  }
  ok("local authentication fixture and D1 probe are not enabled");
}

function main() {
  if (!env || !(env in CONFIGS)) {
    console.error("Usage: node scripts/preflight.mjs --env dev|staging|production [--skip-build] [--skip-secrets] [--first-deploy]");
    process.exit(2);
  }

  const configPath = CONFIGS[env];
  console.log(`\nPreflight: ${env} (${configPath})`);

  const config = loadConfig(configPath);
  if (!config) {
    console.log("\nFAIL");
    process.exit(1);
  }
  ok(`configuration loaded`);

  if (!config.name || typeof config.name !== "string") fail("Worker name is missing");
  if (!config.main) fail("Worker main entry is missing");

  if (env === "dev") {
    if (!String(config.name).includes("local")) fail("dev config name must contain 'local'");
    if (config.vars?.APP_ENV !== "development") fail("dev vars.APP_ENV must be 'development'");
    checkD1(config, "think-to-type-staging-local");
    checkSensitiveAssetRouting(config);
    checkRateLimits(config, "dev");
    if (!skipBuild) checkBuildArtifacts(config.main);
    else warn("build artifact check skipped");
  }

  if (env === "staging") {
    if (config.name !== "think-to-type-staging") fail("staging Worker name must be think-to-type-staging");
    if (config.vars?.APP_ENV !== "staging") fail("staging vars.APP_ENV must be 'staging'");
    if (!String(config.vars?.APP_ORIGIN ?? "").startsWith("https://")) fail("staging vars.APP_ORIGIN must be https");
    if (config.workers_dev !== true) warn("workers_dev is not true; confirm the staging route is intentional");
    checkD1(config, "think-to-type-staging");
    checkSensitiveAssetRouting(config);
    checkRateLimits(config, "staging");
    checkLocalFixtureFlagsDisabled(config);
    checkVars(config, REQUIRED_VARS);
    if (!skipBuild) checkBuildArtifacts(config.main);
    else warn("build artifact check skipped");
    checkSecrets(configPath);
  }

  if (env === "production") {
    if (config.name !== "think-to-type-production") fail("production Worker name must be think-to-type-production");
    if (config.vars?.APP_ENV !== "production") fail("production vars.APP_ENV must be 'production'");
    if (!String(config.vars?.APP_ORIGIN ?? "").startsWith("https://")) fail("production vars.APP_ORIGIN must be https");
    if (config.workers_dev !== false) fail("production workers_dev must be false");
    if (process.env.CONFIRM_PRODUCTION !== "think-to-type-production") {
      fail("set CONFIRM_PRODUCTION=think-to-type-production to authorize a production preflight");
    }
    checkD1(config, "think-to-type-production");
    checkSensitiveAssetRouting(config);
    checkRateLimits(config, "production");
    checkLocalFixtureFlagsDisabled(config);
    checkVars(config, REQUIRED_VARS);
    if (!skipBuild) checkBuildArtifacts(config.main);
    else warn("build artifact check skipped");
    checkSecrets(configPath);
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
