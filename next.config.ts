import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

if (process.env.OPENNEXT_CLOUDFLARE_DEV === "true") {
  initOpenNextCloudflareForDev({ configPath: "wrangler.dev.jsonc" });
}

const nextConfig: NextConfig = {
  // OpenNext packages the standalone server output into the Worker bundle.
  // On Windows this emits a junction that scripts/prepare-opennext-windows.mjs
  // dereferences before OpenNext copies the tree.
  output: "standalone",
  // OpenNext needs Prisma's workerd-aware package exports to remain external.
  serverExternalPackages: ["@prisma/client", ".prisma/client"],
  async headers() {
    const headers = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ];

    if (process.env.NODE_ENV === "production") {
      headers.push({ key: "Strict-Transport-Security", value: "max-age=31536000" });
    }

    return [{ source: "/:path*", headers }];
  },
};

export default nextConfig;
