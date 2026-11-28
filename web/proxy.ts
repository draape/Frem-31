import { NextResponse, type NextRequest } from 'next/server';

// The old WordPress site linked internally by id: `/?page_id=57`, `/?p=1234`.
// These redirect to wherever the page or post ended up, built from
// lib/redirects/legacy-urls.csv and inlined by next.config.mjs.
//
// This lives in Proxy rather than `next.config` redirects because Proxy runs
// before the cache: on Netlify the prerendered `/` is cached under a key that
// ignores `page_id` and `p`, so a config redirect matching on the query only
// fires on a cache miss and `/?page_id=57` would usually just get the home page.
const targets: Record<string, string> = JSON.parse(process.env.LEGACY_WP_ID_REDIRECTS ?? '{}');

export function proxy(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  for (const key of ['page_id', 'p']) {
    const id = searchParams.get(key);
    const target = id ? targets[`${key}=${id}`] : undefined;
    if (target) {
      // A fresh URL drops the query: the target is the page's clean URL.
      return NextResponse.redirect(new URL(target, request.url), 301);
    }
  }

  // An id WordPress never had: serve the home page as usual.
  return NextResponse.next();
}

// Only `/` with one of the id parameters; plain `/` never runs this.
export const config = {
  matcher: [
    { source: '/', has: [{ type: 'query', key: 'page_id' }] },
    { source: '/', has: [{ type: 'query', key: 'p' }] },
  ],
};
