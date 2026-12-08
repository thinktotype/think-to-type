import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const port = process.env.PAGES_PORT ?? "8788";
const persistTo = process.env.WRANGLER_PERSIST_TO;

const wranglerEntry = fileURLToPath(
  new URL("../node_modules/wrangler/bin/wrangler.js", import.meta.url),
);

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

const devConfig = JSON.parse(stripJsonc(fs.readFileSync("wrangler.dev.jsonc", "utf8")));
const d1Binding = devConfig.d1_databases?.[0];

const args = [
  wranglerEntry,
  "pages",
  "dev",
  "dist",
  "--port",
  port,
  "--compatibility-date",
  devConfig.compatibility_date ?? "2026-09-29",
];

if (d1Binding?.binding && (d1Binding?.database_id || d1Binding?.database_name)) {
  args.push("--d1", `${d1Binding.binding}=${d1Binding.database_id ?? d1Binding.database_name}`);
}

if (persistTo) {
  args.push("--persist-to", persistTo);
}

for (const [key, value] of Object.entries(devConfig.vars ?? {})) {
  const effectiveValue =
    key === "APP_ORIGIN" && !process.env.KEEP_DEV_APP_ORIGIN
      ? `http://localhost:${port}`
      : String(value);
  args.push("--binding", `${key}=${effectiveValue}`);
}

const child = spawn(process.execPath, args, {
  env: {
    ...process.env,
    XDG_CONFIG_HOME: path.join(process.cwd(), ".wrangler-config"),
  },
  stdio: "inherit",
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => child.kill(signal));
}

child.on("exit", (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exit(code ?? 1);
});
