const { readFileSync } = require('node:fs');
const path = require('node:path');

// Redirects for the old WordPress site at frem-31.no, generated from
// `legacy-urls.csv` (#39). Every old URL is a row:
//
// - `keep`     the page lives on at the same URL in Sanity; no path redirect.
// - `redirect` the URL 301s to `target`, which is always a `keep` row's URL.
//
// Pages and posts also carry their WordPress id, because the old site linked
// internally by id (`/?page_id=57`, `/?p=1234`). Those get a query redirect to
// wherever the page or post ended up.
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
  return legacyRows().flatMap((row) => {
    const redirects = [];

    if (row.disposition === 'redirect') {
      redirects.push({ source: row.source, destination: row.target, statusCode: MOVED });
    }

    const queryKey = { page: 'page_id', post: 'p' }[row.type];
    if (queryKey && row.wp_id) {
      redirects.push({
        source: '/',
        // Anchored: `has` values are patterns, so a bare `57` would also
        // match `?page_id=157`.
        has: [{ type: 'query', key: queryKey, value: `^${row.wp_id}$` }],
        destination: row.target,
        statusCode: MOVED,
      });
    }

    return redirects;
  });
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

module.exports = { legacyRows, legacyRedirects };
