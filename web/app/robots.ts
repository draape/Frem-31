import type { MetadataRoute } from 'next';

// Everything is crawlable; individual pages opt out through `seo.noIndex`,
// which sets a robots meta tag and drops them from the sitemap.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: new URL('/sitemap.xml', process.env.NEXT_PUBLIC_SITE_URL!).toString(),
  };
}
