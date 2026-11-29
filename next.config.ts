import type { NextConfig } from "next";

const pagesBase = process.env.GITHUB_PAGES === "true" ? "/Gift-Christmas" : "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  ...(pagesBase ? { basePath: pagesBase } : {}),
  env: {
    NEXT_PUBLIC_BASE_PATH: pagesBase,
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
