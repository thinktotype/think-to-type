import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const nextCli = fileURLToPath(new URL("../node_modules/next/dist/bin/next", import.meta.url));
const child = spawn(process.execPath, [nextCli, "dev"], {
  env: {
    ...process.env,
    OPENNEXT_CLOUDFLARE_DEV: "true",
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
