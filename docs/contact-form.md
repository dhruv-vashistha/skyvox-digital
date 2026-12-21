# Contact form (leads)

Everything here runs on Cloudflare free tiers (Workers Free, D1 free, Turnstile free, Email Sending to verified addresses).

The contact section posts to `POST /api/contact`, handled by the Worker in `src/worker.ts`
(`src/server/contact.ts`). Each enquiry is checked with Cloudflare Turnstile, saved to the D1
table `leads` (`migrations/0001_create_leads.sql`) and, when email is set up, emailed to the agency.
A hidden honeypot field and server-side validation filter out simple bots.

## Local development

```sh
cp .dev.vars.example .dev.vars        # Turnstile test secret (always passes)
npm run db:migrate:local              # create the leads table locally
npm run preview:worker                # build + wrangler dev on http://localhost:8787
```

Notification emails are simulated locally; wrangler prints them and saves them under `.wrangler/tmp/email`.

## One-time production setup

1. Create the database and paste the printed id into `database_id` in `wrangler.jsonc`:
   `npx wrangler d1 create skyvox-leads`
2. Create a Turnstile widget (Cloudflare dashboard → Turnstile) for your site's hostname(s), then:
   - build with the public site key: `PUBLIC_TURNSTILE_SITE_KEY=<site key>` (e.g. in `.env`)
   - store the secret: `npx wrangler secret put TURNSTILE_SECRET_KEY`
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
