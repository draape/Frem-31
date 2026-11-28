import { legacyIdRedirects, legacyRedirects } from './lib/redirects/legacy.cjs';

// Fail the build up front, rather than at request time, when Sanity or the
// site URL is not configured. The Sanity names are kept in sync with
// lib/sanity/env.ts.
const requiredEnv = [
  'NEXT_PUBLIC_SANITY_PROJECT_ID',
  'NEXT_PUBLIC_SANITY_DATASET',
  'NEXT_PUBLIC_SANITY_API_VERSION',
  'NEXT_PUBLIC_SITE_URL',
];

for (const name of requiredEnv) {
  if (!process.env[name]) {
    throw new Error(`Missing environment variable: ${name} (see web/.env.example)`);
  }
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Sanity images: crop, hotspot and target size are in the query string
    // (built by urlFor), so `search` is left open. The path is pinned to this
    // project's dataset.
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
        port: '',
        pathname: `/images/${process.env.NEXT_PUBLIC_SANITY_PROJECT_ID}/${process.env.NEXT_PUBLIC_SANITY_DATASET}/**`,
      },
    ],
  },
  // The old WordPress URLs all end in `/`. Matching them keeps every indexed
  // URL and inbound link working without a redirect hop.
  trailingSlash: true,
  // Inlined at build time for proxy.ts, so the WordPress id redirects come from
  // the same CSV as the path redirects without reading it at request time.
  env: {
    LEGACY_WP_ID_REDIRECTS: JSON.stringify(legacyIdRedirects()),
  },
  async redirects() {
    return legacyRedirects();
  },
};

export default nextConfig;
