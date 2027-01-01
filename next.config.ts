import type { NextConfig } from "next";

const isGitHubPages = process.env.GITHUB_PAGES === "true";
const pagesBasePath = isGitHubPages ? "/Hoppla" : "";

const nextConfig: NextConfig = {
  output: isGitHubPages ? "export" : undefined,
  basePath: pagesBasePath,
  assetPrefix: isGitHubPages ? "/Hoppla/" : "",
  trailingSlash: isGitHubPages,
  env: {
    NEXT_PUBLIC_BASE_PATH: pagesBasePath,
  },
  images: {
    unoptimized: isGitHubPages,
    // Allow cache-busting query params on local scene/thumbnail assets.
    localPatterns: [
      { pathname: "/scenes/**" },
      { pathname: "/thumbnails/**" },
      { pathname: "/ui/**" },
      { pathname: "/Hoppla/scenes/**" },
      { pathname: "/Hoppla/thumbnails/**" },
      { pathname: "/Hoppla/ui/**" },
    ],
  },
  cacheComponents: !isGitHubPages,
  partialPrefetching: !isGitHubPages,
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
