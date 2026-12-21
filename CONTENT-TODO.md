# Content still needed

Everything below shows on the site with an orange **PLACEHOLDER** label until it's replaced.

| What | Where it shows | Where to edit |
| --- | --- | --- |
| Team names, roles, short bios, photos | /about/ (Team) | `src/data/proof.ts` → `team` (photos go in `public/team/`) |
| Agency story (when/why you started, where you're based, who you work with) | /about/ | `src/pages/about.astro` |
| 2–3 client testimonials (quote, name, role, company) and permission to use them | Home, /about/ | `src/data/proof.ts` → `testimonials` |
| Case studies (client, challenge, what you did, 2 result numbers) | /work/, each service page | `src/data/proof.ts` → `caseStudies` |
| Pricing or "from" prices and typical timelines per service | Each service page | `src/data/services.ts` → `placeholderPricing` |
| Social profile links (Instagram, LinkedIn, X) | Search results data, X cards | `src/config/site.ts` → `social` |
| Analytics account (Cloudflare Web Analytics token, GA4 id or Plausible domain) | All pages | `src/config/site.ts` → `analytics` |
| Final domain, if moving off workers.dev | Canonical links, sitemap, social previews | `src/config/site.ts` → `url` and `astro.config.mjs` → `site` |

Service page copy in `src/data/services.ts` (intros, deliverables, FAQs) is a first draft. Please review it.

When an item is done, remove its `<Placeholder>` wrapper (or set `placeholder: false` in the data).
