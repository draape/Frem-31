const { readFileSync } = require('node:fs');
const path = require('node:path');

// Redirects for the old WordPress site at frem-31.no, generated from
// `legacy-urls.csv` (#39). Every old URL is a row:
//
// - `keep`     the page lives on at the same URL in Sanity; no path redirect.
// - `redirect` the URL 301s to `target`, which is always a `keep` row's URL.
//
// Pages and posts also carry their WordPress id, because the old site linked
// internally by id (`/?page_id=57`, `/?p=1234`). `legacyIdRedirects()` maps
// those to wherever the page or post ended up; `proxy.ts` applies them. They
// can't be `next.config` redirects: on Netlify the prerendered `/` is served
// from a cache whose key ignores `page_id` and `p`, so a redirect matching on
// the query only fires on a cache miss. Proxy runs before that cache.
//
// CommonJS on purpose: next.config.mjs (ESM) imports it, and so do the
// Playwright specs, which are compiled to CommonJS and can't load an ES module.

const CSV_PATH = path.join(__dirname, 'legacy-urls.csv');

// Old URLs that moved for good: 301, the code search engines and SEO tools
// expect for a site migration (Next's `permanent: true` would send 308).
const MOVED = 301;

function legacyRows() {
  const [header, ...lines] = parseCsv(readFileSync(CSV_PATH, 'utf8'));
  return lines.map((cells) => Object.fromEntries(header.map((key, i) => [key, cells[i] ?? ''])));
}

function legacyRedirects() {
  return legacyRows()
    .filter((row) => row.disposition === 'redirect')
    .map((row) => ({ source: row.source, destination: row.target, statusCode: MOVED }));
}

// `{ 'page_id=57': '/fotball/', 'p=1234': '/kontaktpersoner/', ... }`
function legacyIdRedirects() {
  const queryKey = { page: 'page_id', post: 'p' };
  return Object.fromEntries(
    legacyRows()
      .filter((row) => queryKey[row.type] && row.wp_id)
      .map((row) => [`${queryKey[row.type]}=${row.wp_id}`, row.target])
  );
}

// Just enough RFC 4180 for this file: comma-separated, fields optionally in
// double quotes, with `""` for a literal quote inside them.
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];

    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (char === '"') {
        quoted = false;
      } else {
        field += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ',') {
      row.push(field);
      field = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      if (row.some((cell) => cell !== '')) rows.push(row);
      row = [];
      field = '';
    } else {
      field += char;
    }
  }

  row.push(field);
  if (row.some((cell) => cell !== '')) rows.push(row);
  return rows;
}

module.exports = { legacyRows, legacyRedirects, legacyIdRedirects };
