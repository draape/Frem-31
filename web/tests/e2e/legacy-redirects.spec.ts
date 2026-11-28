import { test, expect } from '@playwright/test';
import { legacyRows } from '../../lib/redirects/legacy.cjs';

// Every URL of the old WordPress site that did not survive must 301 straight
// to its replacement (#39). Driven by the same CSV next.config.mjs reads, so a
// row added there is tested here too. Targets are pages in the production
// dataset, so this checks the redirect itself, not that the target renders.
const rows = legacyRows();
const redirects = rows.filter((row) => row.disposition === 'redirect');

test.describe('Old WordPress URLs', () => {
  for (const row of redirects) {
    test(`${row.type} ${row.source} -> ${row.target}`, async ({ request }) => {
      const response = await request.get(row.source, { maxRedirects: 0 });

      expect(response.status()).toBe(301);
      expect(response.headers().location).toBe(row.target);
    });
  }

  // Handled by proxy.ts, before any cache. The redirect drops the query, so the
  // visitor lands on the page's clean URL.
  test('a WordPress page id redirects to the surviving page', async ({ request }) => {
    const response = await request.get('/?page_id=57', { maxRedirects: 0 });

    expect(response.status()).toBe(301);
    const location = new URL(response.headers().location, 'http://localhost');
    expect(location.pathname).toBe('/fotball/');
    expect(location.search).toBe('');
  });

  test('a WordPress post id redirects to its replacement', async ({ request }) => {
    const post = rows.find((row) => row.type === 'post' && row.source === '/god-sommer/');
    const response = await request.get(`/?p=${post!.wp_id}`, { maxRedirects: 0 });

    expect(response.status()).toBe(301);
    const location = new URL(response.headers().location, 'http://localhost');
    expect(location.pathname).toBe(post!.target);
    expect(location.search).toBe('');
  });

  test('an id WordPress never had serves the home page', async ({ request }) => {
    // 57 is /fotball/; 157 is no WordPress page, so `/` is served as is.
    const response = await request.get('/?page_id=157', { maxRedirects: 0 });

    expect(response.status()).toBe(200);
  });

  test('the home page without an id is untouched', async ({ request }) => {
    const response = await request.get('/', { maxRedirects: 0 });

    expect(response.status()).toBe(200);
  });
});
