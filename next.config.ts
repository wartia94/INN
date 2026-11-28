import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

// Rende disponibili D1, R2 e i secret anche con "next dev".
import("@opennextjs/cloudflare").then((m) => m.initOpenNextCloudflareForDev());
