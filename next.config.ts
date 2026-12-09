import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Every page is per-user and dynamic, so Cache Components stays off.
  // Event pictures arrive through a server action. The browser shrinks them
  // first; this leaves room for one that could not be shrunk.
  experimental: {
    serverActions: { bodySizeLimit: "5mb" },
  },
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
