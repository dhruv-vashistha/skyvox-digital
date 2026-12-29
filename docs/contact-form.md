# Contact form (leads)

Everything here runs on Cloudflare free tiers (Workers Free, D1 free, Turnstile free, Email Sending to verified addresses).

The contact section posts to `POST /api/contact`, handled by the Worker in `src/worker.ts`
(`src/server/contact.ts`). Each enquiry is checked with Cloudflare Turnstile, saved to the D1
table `leads` (`migrations/0001_create_leads.sql`) and, when email is set up, emailed to the agency.
It can also log each enquiry in a Google Sheet and email the team: see `docs/enquiry-alerts.md`.
A hidden honeypot field and server-side validation filter out simple bots.

The form asks one question at a time (`src/components/ContactForm.astro`). It sits in the contact section, and
any link to `#contact` opens the same form as a pop-up. The rules for each answer are in `src/lib/lead-fields.ts`,
used by both the browser and the Worker. Turnstile is fetched only once someone starts the form.

## Local development

```sh
cp .dev.vars.example .dev.vars        # Turnstile test secret (always passes)
npm run db:migrate:local              # create the leads table locally
PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA npm run preview:worker   # build + wrangler dev on :8787
```

(`astro dev` picks the test site key automatically; a production build uses the real widget, which
only works on the allowed hostnames, hence the override above.)

Notification emails are simulated locally; wrangler prints them and saves them under `.wrangler/tmp/email`.

## One-time production setup

1. Done (Dec 2026): D1 database `skyvox-leads` (id in `wrangler.jsonc`) with migration 0001 applied.
2. Done (Dec 2026): Turnstile widget "skyvox-digital contact form" (managed mode, free) for
   `skyvox-digital.dvas7337.workers.dev` and `skyvoxdigital.com`. Its public site key is in
   `src/components/ContactForm.astro`. Still to do at deploy time: store the widget's secret with
   `npx wrangler secret put TURNSTILE_SECRET_KEY` (Cloudflare dashboard → Turnstile → widget → Settings).
   Add any new hostname to the widget before the form is used there.
3. Email notifications (optional, free): Cloudflare Email Sending is free on the Workers Free plan
   when it sends to a *verified destination address* in your own account, which is all a lead alert needs.
   - Add `skyvoxdigital.com` to Cloudflare (Free plan) and onboard it as a sending domain.
   - Add and verify `LEAD_NOTIFY_TO` as a destination address (Email Service → Email Routing → Destination addresses).
   - Uncomment `send_email` in `wrangler.jsonc`.
   Without this, leads are still saved, just not emailed. Sending to unverified addresses would need the
   Workers Paid plan, and this code never does that.
4. Deploy: `npm run deploy` (builds, applies D1 migrations, deploys the Worker).

Without `TURNSTILE_SECRET_KEY` the endpoint refuses submissions (fails closed) and asks visitors to email instead.

View saved leads: `npx wrangler d1 execute skyvox-leads --remote --command "SELECT * FROM leads ORDER BY id DESC LIMIT 20"`
