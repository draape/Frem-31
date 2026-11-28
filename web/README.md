# Frem-31 Web

Website for Sportsklubb Frem-31 featuring Frembanen pitch information and calendar.

## Tech Stack

- **Next.js 14** - React framework with App Router
- **Panda CSS** - CSS-in-JS with design tokens
- **Arc UI** - Headless component primitives
- **TypeScript** - Type safety
- **Playwright** - E2E testing

## Getting Started

### Prerequisites

- Node.js 22+ (see .nvmrc; CI uses 24)
- pnpm 10+

### Installation

```bash
pnpm install
```

### Development

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to view the site.

### Build

```bash
pnpm build
```

Generates static HTML in the `out/` directory.

### Testing

```bash
pnpm test
```

Runs Playwright E2E tests.

### Linting

```bash
pnpm lint
```

## Project Structure

```
app/                    # Next.js App Router pages
  (site)/[[...slug]]/page.tsx # Pages from Sanity, including the front page
  (site)/ui/page.tsx   # Component sandbox (hand-written)
  layout.tsx           # Root layout: header and footer from siteSettings
  not-found.tsx        # 404 for notFound() and unmatched URLs
components/
  content/             # Page content blocks (text, image, map, split, …)
  calendar/            # The EasyPlay calendar embed
  layout/              # Header, Footer, Navigation
  ui/                  # Reusable UI components
lib/
  sanity/              # Client, queries, path and link helpers
  types/               # TypeScript type definitions
public/images/         # Static assets
tests/e2e/             # Playwright tests
```

## Pages from Sanity

`app/(site)/[[...slug]]/page.tsx` renders every published `page` document at its `path.fullPath`: `/` is the front page, `/parent/child` a nested page. Unknown paths return 404. Pages without a `fullPath` are not reachable. A page renders its header and then its content blocks in Studio order. `/frembanen` and `/banekalender` are ordinary Sanity pages (created by `studio/scripts/migrateLegacyPages.ts`); navigation comes from the `siteSettings` document.

- **Revalidation:** time-based ISR with a 60 s window (`revalidate = 60`). Reads go through Sanity's API CDN, which can add a few seconds, so published changes appear within about a minute. Pages published after a deploy render on their first request without a rebuild. Drafts never show; the client uses the `published` perspective.
- **Build:** `pnpm build` queries Sanity for all page paths (`generateStaticParams`), so it needs the `NEXT_PUBLIC_SANITY_*` variables and network access.
- **Shadowed paths:** `/ui` belongs to a hand-written route, which takes priority over the catch-all at exactly that path. A Sanity page with that `fullPath` never renders and is left out of the build (`SHADOWED_PATHS` in `lib/sanity/paths.ts`). Pages below it, such as `/ui/child`, render as usual.
- **Trailing slashes:** `trailingSlash: true`, so every page is served at `/path/`, matching the old WordPress URLs. Links, canonical URLs and the sitemap all use `pageHref()` from `lib/sanity/paths.ts`, so nothing the site emits costs a redirect hop.
- **Old WordPress URLs:** `lib/redirects/legacy-urls.csv` lists every URL of the old frem-31.no — pages, posts, category, tag and author archives. Each either survives at the same URL or 301s to the page that replaced it; `next.config.mjs` loads these through `lib/redirects/legacy.cjs`. The old site also linked by WordPress id (`/?page_id=57`, `/?p=1234`); `proxy.ts` redirects those, because on Netlify the cached home page would otherwise answer them before a `next.config` redirect could.
- **Sitemap and robots:** `app/sitemap.ts` lists every published page except those with `seo.noIndex`; `app/robots.ts` points crawlers at it.

## Design Tokens

Colors are configured in `panda.config.ts`:

- **Primary**: Blue (#2854FF)
- **Accent**: Yellow (#FFE61A)
- **Grey scale**: #000000 to #FAFAFA
