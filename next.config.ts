import bundleAnalyzer from "@next/bundle-analyzer";
import type { NextConfig } from "next";
import { CONTENT_SECURITY_POLICY, REPORTING_ENDPOINTS } from "./src/config/csp";
import { HOME_SPORT, SEASONS, SPORT_IDS } from "./src/config/seasons";
import { sportlessPages } from "./src/config/sportless-redirects";
import { sportPagePath } from "./src/config/sports";

// The one host the site is served from (src/app/metadata.ts canonicals).
const CANONICAL_HOST = "www.jthomanalytics.com";

const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
});

const nextConfig: NextConfig = {
  // Production optimizations.
  // NOTE: We intentionally do NOT override splitChunks here. The previous
  // override forced all of node_modules into a single ~288 kB "vendors" chunk
  // shared by every route (with chunks:"all", it even hoisted lazily-imported
  // libs like Recharts into the eager bundle). Next 14's default chunking
  // produces granular per-package chunks and keeps async-only deps in async
  // chunks, so each route loads closer to what it actually uses.
  ...(process.env.NODE_ENV === "production" && {
    compress: true,
  }),

  // Universal settings
  poweredByHeader: false,

  // The service worker (src/sw.ts) is bundled with esbuild by the Serwist
  // route handler at src/app/serwist/[path]/route.ts; keep esbuild out of
  // the server bundle (what @serwist/turbopack's withSerwist() does).
  serverExternalPackages: ["esbuild", "esbuild-wasm"],
  reactStrictMode: true,

  // Experimental features
  experimental: {
    optimizePackageImports: ["lucide-react", "chart.js", "react-chartjs-2"],
    optimizeCss: process.env.NODE_ENV === "production",
    webpackBuildWorker: true,
  },

  // Logos are the site's only next/image content, and the files in
  // public/images/{team,conf}_logos are already shrunk to the size they're
  // shown at (scripts/shrink-logos.mjs), so they're served as-is: no
  // on-demand resize per logo, per width, per format on Vercel's image
  // optimizer, which made logos slow to appear (or missing) on a cold cache.
  images: {
    unoptimized: true,
  },

  compiler: {
    removeConsole:
      process.env.NODE_ENV === "production"
        ? {
            exclude: ["error", "warn"],
          }
        : false,
  },

  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "Referrer-Policy",
            value: "origin-when-cross-origin",
          },
          {
            // Report-only until the reports are clean (src/config/csp.ts).
            key: "Content-Security-Policy-Report-Only",
            value: CONTENT_SECURITY_POLICY,
          },
          {
            key: "Reporting-Endpoints",
            value: REPORTING_ENDPOINTS,
          },
        ],
      },
      {
        // Logo files keep their names when replaced, so cache for a day
        // (then revalidate in the background) rather than forever. Without
        // this, Vercel sends max-age=0 and every logo is re-checked on every
        // page view - 180 requests on the compare pages.
        source: "/images/:folder(team_logos|conf_logos)/:file*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
      {
        source: "/sw.js",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, max-age=0",
          },
        ],
      },
    ];
  },

  async redirects() {
    return [
      // In production, any host but www (the Vercel alias
      // analytics-frontend-new.vercel.app, a deployment's own URL) served the
      // whole site as a second copy (SEO audit, Dec 2026). Send it to the same
      // path and query on www in one permanent hop. Listed first, so it runs
      // before the redirects below. Previews, CI and local builds have no
      // VERCEL_ENV=production and are left alone; the apex jthomanalytics.com
      // is sent to www by Vercel's domain settings before it gets here.
      ...(process.env.VERCEL_ENV === "production"
        ? [
            {
              // (.*), not *: `:path*` drops the trailing slash, which made
              // /basketball/standings/ a second hop on www to add it back.
              source: "/:path(.*)",
              missing: [{ type: "host" as const, value: CANONICAL_HOST }],
              destination: `https://${CANONICAL_HOST}/:path`,
              permanent: true,
            },
          ]
        : []),
      // The front page shows HOME_SPORT (src/config/seasons.ts). Temporary
      // (307) so switching sports reaches returning visitors: browsers cache
      // a permanent redirect.
      {
        source: "/",
        destination: sportPagePath(HOME_SPORT, "home"),
        permanent: false,
      },
      // A bare sport URL (/basketball/, /football/) has no page of its own;
      // visitors type it and it 404'd. Send it to the sport's home page.
      ...SPORT_IDS.map((sport) => ({
        source: `/${sport}`,
        destination: sportPagePath(sport, "home"),
        permanent: false,
      })),
      // A page URL without the sport (/ncaa-tourney/, /wins/): that sport's
      // page, or the home sport's when both sports have it. Covers
      // /cfpseeding/, shared that way (Dec 2 error report). Temporary (307),
      // so switching HOME_SPORT reaches returning visitors.
      ...sportlessPages().map(({ sport, slug }) => ({
        source: `/${slug}`,
        destination: sportPagePath(sport, slug),
        permanent: false,
      })),
      // A bowl picks sheet without the sport (/inputbowlpicks/Jacob/, Dec 7
      // error report). The bare /inputbowlpicks/ is covered just above.
      {
        source: "/inputbowlpicks/:person",
        destination: "/football/inputbowlpicks/:person/",
        permanent: false,
      },
      // This season's results page by the name of the older bowl picks page
      // (/football/26-27bowlpicks/, Dec 8 error report).
      {
        source: "/football/26-27bowlpicks",
        destination: "/football/26-27bowlpickresults/",
        permanent: false,
      },
      // The folders above a DataDesk article have no page of their own (Dec 23
      // error report). Send them to the list of articles. Temporary (307), in
      // case either gets its own page.
      ...[
        "/datadesk/basketball",
        "/datadesk/basketball/conference-snapshot",
        "/datadesk/basketball/conference-snapshot/:conference",
      ].map((source) => ({
        source,
        destination: "/datadesk/",
        permanent: false,
      })),
      // The current season has no season in its URLs
      // (docs/decisions/url-policy.md): /football/2026-27/wins/ is the same
      // page as /football/wins/. Temporary (307), because at rollover the
      // same URL becomes an archive page. Query strings are kept.
      ...SPORT_IDS.map((sport) => ({
        source: `/${sport}/${SEASONS[sport].current}/:path*`,
        destination: `/${sport}/:path*/`,
        permanent: false,
      })),
    ];
  },

  async rewrites() {
    return [
      // Serve the service worker at /sw.js, the URL returning visitors'
      // browsers already have registered, so they update in place.
      { source: "/sw.js", destination: "/serwist/sw.js" },
      { source: "/sw.js.map", destination: "/serwist/sw.js.map" },
    ];
  },

  trailingSlash: true,
};

export default withBundleAnalyzer(nextConfig);
