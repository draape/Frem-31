import type { MetadataRoute } from 'next';
import {
  SITEMAP_QUERY,
  isShadowedPath,
  pageHref,
  sanityFetch,
  type SitemapResult,
} from '@/lib/sanity';

// Every published page that can be reached and indexed. Pages marked
// `seo.noIndex` are left out, as are paths a hand-written route shadows.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = await sanityFetch<SitemapResult>({ query: SITEMAP_QUERY });
  const origin = process.env.NEXT_PUBLIC_SITE_URL!;

  return pages
    .filter((page) => !isShadowedPath(page.fullPath))
    .map((page) => ({
      url: new URL(pageHref(page.fullPath), origin).toString(),
      lastModified: page._updatedAt,
    }));
}
