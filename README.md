# SkyVox Digital

Marketing site for SkyVox Digital, built with [Astro](https://astro.build) and served from a Cloudflare Worker. Static pages come from `./dist`; the Worker (`src/worker.ts`) handles only `/api/*` (contact form, content for builds), `/admin*` (leads inbox, clients, website editor) and `/client*` (client area).

## Pages

| Route | File |
| --- | --- |
| `/` | `src/pages/index.astro` |
| `/services/` and `/services/<slug>/` | `src/pages/services/` (content in `src/data/services.ts`) |
| `/about/` (team, testimonials) | `src/pages/about.astro` |
| `/work/` (case studies) | `src/pages/work.astro` |
| `/sitemap.xml`, `/robots.txt` | `src/pages/sitemap.xml.ts`, `src/pages/robots.txt.ts` |
| `/admin` | `src/server/admin.ts` (see `docs/admin-setup.md`) |
| `/client` | `src/server/portal.ts` (see `docs/client-area.md`) |

Text and photos are edited in **Admin → Website pages** and **Admin → Photos** (see `docs/site-content.md`). The originals are in `src/content/schema.ts` and `src/data/services.ts`.
Site name, URL and analytics switches live in `src/config/site.ts`.
Content still to add is listed in `CONTENT-TODO.md`. Empty sections stay off the site.
The contact form is set up as described in `docs/contact-form.md`.

## SEO and analytics

- Every page gets a title, description, canonical URL, Open Graph and X/Twitter tags and JSON-LD from `src/layouts/Layout.astro`. Pass `title`, `description` and `image` props to override.
- The default social preview image is `public/og-image.png` (1200×630).
- Analytics are off until a value is set in `src/config/site.ts`. Add `data-track="event_name"` to any link or button to send a click event. Successful contact form submissions send `lead_submitted`.

## Commands

| Command | What it does |
| :--- | :--- |
| `npm install` | Install dependencies |
| `npm run dev` | Start the local dev server at `localhost:4321` |
| `npm run build` | Build the site into `./dist/` |
| `npm run preview:worker` | Build and run the full Worker locally |
| `npm run check:worker` | Type-check the Worker code |
| `npm run deploy` | Build, apply D1 migrations and deploy to Cloudflare |
