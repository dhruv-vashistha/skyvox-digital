# SkyVoxDigital website

Astro static site deployed to Cloudflare Workers (static assets, see `wrangler.jsonc`).

## Pages

| Route | File |
| --- | --- |
| `/` | `src/pages/index.astro` |
| `/services/` and `/services/<slug>/` | `src/pages/services/` (content in `src/data/services.ts`) |
| `/about/` (team, testimonials) | `src/pages/about.astro` |
| `/work/` (case studies) | `src/pages/work.astro` |
| `/sitemap.xml`, `/robots.txt` | `src/pages/sitemap.xml.ts`, `src/pages/robots.txt.ts` |

Site name, URL, email, social links and analytics switches live in `src/config/site.ts`.
Placeholder content still to replace is listed in `CONTENT-TODO.md`.

## SEO and analytics

- Every page gets a title, description, canonical URL, Open Graph and X/Twitter tags and JSON-LD from `src/layouts/Layout.astro`. Pass `title`, `description` and `image` props to override.
- The default social preview image is `public/og-image.png` (1200×630).
- Analytics are off until a value is set in `src/config/site.ts`. Add `data-track="event_name"` to any link or button to send a click event.

## Commands

```sh
npm ci
npm run dev       # local dev server
npm run build     # build to ./dist
npx wrangler deploy  # deploy ./dist to Cloudflare Workers
```
