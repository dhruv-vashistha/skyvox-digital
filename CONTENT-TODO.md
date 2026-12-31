# Content still needed

These sections stay off the site until they're filled in, and appear by themselves once they are.
In **Admin → Website pages**, pages with an empty section say "to fill". Use only real people,
clients, quotes and results. The exception is the team: Home and About show two empty photo cards until people are added.

| What | Where to edit in Admin → Website pages |
| --- | --- |
| Team names, roles, short bios, photos | Home → Who we are → Founders, or About → Team (with bios) |
| Agency story (when/why you started, where you're based, who you work with) | About → Your story |
| 2–3 client testimonials, with permission to use them | On every page → Client testimonials |
| Case studies (client, challenge, what you did, results) | Our work → Case studies |
| Price and timeline for each service | Each service → Price and timeline |

Already on the site, but still worth doing:

| What | Where |
| --- | --- |
| Package name, prices and what is included | Home → Package |
| Social profile links | On every page → Contact details |
| Review the service page texts, which are a first draft | Each service |
| Analytics account (Cloudflare Web Analytics token, GA4 id or Plausible domain) | `src/config/site.ts` → `analytics` |
| Final domain, if moving off workers.dev | `src/config/site.ts` → `url` and `astro.config.mjs` → `site` |
