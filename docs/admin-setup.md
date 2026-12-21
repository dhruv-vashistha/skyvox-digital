# Admin area (/admin)

`/admin` is the internal leads inbox. It lists enquiries saved by the website
contact form (D1 table `leads`) and lets the team set each lead's status
(new, contacted, won, lost) and keep notes. Clients and Projects are shown as
"Soon" in the sidebar and will be added as their own sections and tables.

Code: `src/server/admin.ts` (routes and API), `src/server/admin-page.ts` (page),
`src/server/access.ts` (login check). `src/worker.ts` sends `/admin`, `/admin/*`
and `/api/admin/*` to `handleAdmin`.

## How login works

Login is handled by **Cloudflare Access** (Zero Trust, free for up to 50 users).
Access shows a sign-in screen (one-time email code, or Google) before the
request reaches the Worker. The Worker then checks the signed Access token on
every request, so `/admin` stays closed even if Access is misconfigured.
Until the two variables below are set, `/admin` returns 403 for everyone.

## One-time setup (Cloudflare dashboard)

1. Zero Trust → Settings → note your **team domain**, e.g. `skyvox.cloudflareaccess.com`.
2. Zero Trust → Access → Applications → **Add an application** → Self-hosted.
   - Domain: `skyvox-digital.dvas7337.workers.dev`, paths `admin` and `api/admin`
     (add your custom domain too once you have one).
   - Policy: Allow, Include → Emails → the team's email addresses.
   - Login method: One-time PIN (and Google if wanted).
3. Copy the application's **Application Audience (AUD) tag**.
4. Add Worker variables (Workers → skyvox-digital → Settings → Variables, or in
   `wrangler.jsonc` under `vars`):
   - `ACCESS_TEAM_DOMAIN` = the team domain from step 1
   - `ACCESS_AUD` = the AUD tag from step 3
5. Deploy.

Workers.dev also has a built-in "Enable Cloudflare Access" toggle on the Worker's
Domains & Routes page; that protects the whole workers.dev URL, which would
hide the public site, so use the path-based application above instead.

## Local development

Put this in `.dev.vars` (git-ignored) to skip the login check on `localhost` only:

```
ADMIN_DEV_BYPASS="true"
```

Then `npm run build`, `npx wrangler d1 migrations apply skyvox-leads --local`,
`npx wrangler dev`, and open http://localhost:8787/admin.

## API

All routes need a valid Access login. Writes must be same-origin JSON.

- `GET /api/admin/leads?status=new&q=text` → `{ leads, counts }` (newest first, max 500)
- `PATCH /api/admin/leads/:id` with `{ "status": "contacted", "notes": "..." }` → `{ lead }`
