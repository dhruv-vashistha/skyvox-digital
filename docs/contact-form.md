# Contact form (leads)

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
3. Email notifications (optional, needs the Workers paid plan): onboard `skyvoxdigital.com` to
   Cloudflare Email Sending, then uncomment `send_email` in `wrangler.jsonc` and check
   `LEAD_NOTIFY_TO` / `LEAD_NOTIFY_FROM`. Without it, leads are still saved, just not emailed.
4. Deploy: `npm run deploy` (builds, applies D1 migrations, deploys the Worker).

Without `TURNSTILE_SECRET_KEY` the endpoint refuses submissions (fails closed) and asks visitors to email instead.

View saved leads: `npx wrangler d1 execute skyvox-leads --remote --command "SELECT * FROM leads ORDER BY id DESC LIMIT 20"`
