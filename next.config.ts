import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Portfolio media is served by vizualgraphics' own /uploads route (see
    // lib/portfolio.ts's assetUrl). Without this, next/image can't optimize
    // a cross-origin source at all — every <Image> fell back to
    // `unoptimized`, shipping full-size originals on every load. Listing
    // the real origin here lets Next resize/compress/cache them properly.
    remotePatterns: [
      { protocol: "https", hostname: "vizualgraphics.com", pathname: "/uploads/**" },
      { protocol: "http", hostname: "localhost", port: "3000", pathname: "/uploads/**" },
    ],
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 86400,
  },
  // Projects open in a dialog on /portfolio — old /portfolio/<slug> links
  // land on the gallery with that piece open (same as vizualgraphics /work).
  async redirects() {
    return [{ source: "/portfolio/:slug", destination: "/portfolio?item=:slug", permanent: true }]
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
}

export default nextConfig
