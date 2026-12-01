import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Dev-Anzeige oben rechts – unten liegt auf dem Handy das ArcMenu
  devIndicators: { position: "top-right" },
  cacheComponents: true,
  partialPrefetching: true,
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
