import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const TARGETS = {
  staging: {
    config: "wrangler.staging.jsonc",
    project: "think-to-type-staging",
  },
  production: {
    config: "wrangler.production.jsonc",
    project: "think-to-type",
  },
};

const envFlagIndex = process.argv.indexOf("--env");
const envName = envFlagIndex >= 0 ? process.argv[envFlagIndex + 1] : undefined;

if (!envName || !(envName in TARGETS)) {
  console.error("Usage: node scripts/deploy-pages.mjs --env staging|production");
  process.exit(2);
}

const target = TARGETS[envName];
const sourceConfig = path.join(ROOT, target.config);
const activeRootConfig = path.join(ROOT, "wrangler.jsonc");

if (!fs.existsSync(sourceConfig)) {
  console.error(`Missing ${target.config}. Create it from ${target.config}.example before deploying.`);
  process.exit(1);
}

function runCommand(command, args) {
  execFileSync(command, args, {
    cwd: ROOT,
    stdio: "inherit",
    shell: process.platform === "win32",
    env: process.env,
  });
}

runCommand("npm", ["run", "build"]);
runCommand("node", ["scripts/preflight.mjs", "--env", envName]);

// Wrangler Pages deploy reads root wrangler.jsonc (not --config), so materialize
// the validated environment config only for the upload and always remove it cleanly.
if (fs.existsSync(activeRootConfig)) {
  console.error("Refusing to overwrite an existing root wrangler.jsonc.");
  process.exit(1);
}

try {
  fs.copyFileSync(sourceConfig, activeRootConfig);
  runCommand("npx", [
    "wrangler",
    "pages",
    "deploy",
    "dist",
    "--project-name",
    target.project,
    "--branch",
    "main",
  ]);
} finally {
  fs.rmSync(activeRootConfig, { force: true });
}
