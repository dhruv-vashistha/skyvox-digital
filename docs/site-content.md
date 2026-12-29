# Editing the website from admin

**Admin → Website pages** lists every page and subpage. Pick one, change its text and photos,
Save, then **Publish to website**. **Admin → Photos** is the photo library, with categories.

## How it works

1. Saving writes a draft to D1 (`site_content`). Only what differs from the original is stored.
2. Publishing copies drafts to `published`, raises the version in `site_publish`, and calls a
   Workers Builds deploy hook.
3. The build (`src/content/index.ts`) reads `/api/site-content` from the live site, downloads the
   photos in use, and makes ordinary static pages. It takes about a minute.
4. The build carries its version in `/content-version.json`. Admin compares that with the
   published version to say whether the site is up to date.

Visitors only ever get static files, which are free and unlimited, so edited content adds no
Worker, D1 or KV use per visit. If a build can't read the content, it fails and the current site
stays up. Pushing code to `main` rebuilds with the last published content, never with drafts.

Everything `/api/site-content` returns is already on the public site. Drafts are not included,
and neither are photos that aren't used in published content.

## Order of sections

On Home, About and the service pages, arrows move sections up and down. The top of the page stays
first, and the contact box stays last except on Home, where it can move too. The order is stored
like any other section, as `<page>.order`. A new block needs its key in that page's `order` in the
schema and a matching `block === "key"` part in the page file.

## Adding a field or section

Everything editable is defined in `src/content/schema.ts`; the admin form is made from it.
Add the field there with its original text, then use it in the page through `src/content`.
Renaming a page, section or field key drops what was stored under the old name.
A section with `needs` stays off the site while that field is empty. Our work is left out of the menu,
footer and sitemap until it has a case study.

A new page needs an entry in `PAGES` and its own file in `src/pages`.

Service names are fixed because the contact form and case studies refer to them.

## Photos

The browser shrinks each photo to 1600 px and makes a 640 px copy before uploading, because the
free Workers plan allows 10 ms of CPU per request. This also removes location data. Files are in
the KV namespace `skyvox-photos` (binding `PHOTOS`), apart from the leads database. A photo in use
can't be deleted. Uploads stop at 900 MB in total; KV holds 1 GB for free.

## One-time setup

1. `npm run db:migrate:remote` (migration 0003), before the code is merged.
2. Worker → Settings → Builds → Deploy Hooks: create one for `main`. Store its URL as the Worker
   secret `DEPLOY_HOOK_URL`. Keep it private: anyone who has it can start builds.

Free plan limits that matter: 3,000 build minutes a month (a publish uses about one), and
1,000 KV writes a day (a photo uses two).

If the live site's content API is broken and a code fix must go out, set the build variable
`SKIP_SITE_CONTENT=1` for that build. It publishes the original text, so remove it and publish
again right after.

## Trying it locally

Set `DEPLOY_HOOK_URL` in `.dev.vars` to any local address that answers a POST, run
`npm run db:migrate:local` and `npm run preview:worker`. After publishing, run
`SITE_CONTENT_URL=http://localhost:8787 npm run build` to see the result on localhost:8787.
A local build without `SITE_CONTENT_URL` uses what is published on the live site.
