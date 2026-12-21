# Admin area (/admin)

`/admin` is the internal leads inbox. It lists enquiries saved by the website
contact form (D1 table `leads`) and lets the team set each lead's status
(new, contacted, won, lost) and keep notes. Clients and Projects are shown as
"Soon" in the sidebar and will be added as their own sections and tables.

Code: `src/server/admin.ts` (routes and API), `src/server/admin-page.ts` (pages),
`src/server/session.ts` (login). `src/worker.ts` sends `/admin`, `/admin/*`
and `/api/admin/*` to `handleAdmin`.

## How login works

`/admin/login` asks for an email and password. Both are Worker **secrets**, so
they never appear in this (public) repository. Only that one email can sign in.
A correct login sets a signed, HttpOnly, SameSite=Strict cookie for 12 hours.
Wrong attempts wait 1.5 seconds. Changing the password signs everyone out.
Until both secrets are set, nobody can sign in. Everything runs on the free
Workers plan; no Zero Trust or payment card needed.

## One-time setup

```
npx wrangler secret put ADMIN_EMAIL      # the email allowed to sign in
npx wrangler secret put ADMIN_PASSWORD   # a long random password (12+ characters)
```

(Or Workers → skyvox-digital → Settings → Variables and Secrets → Add, type "Secret".)

To change the password later, run the second command again.

## Local development

Copy `.dev.vars.example` to `.dev.vars` (git-ignored). It has a test email and
password; or set `ADMIN_DEV_BYPASS="true"` to skip the login on `localhost` only.

Then `npm run db:migrate:local` and `npm run preview:worker`,
and open http://localhost:8787/admin.

## API

All routes need a signed-in session (otherwise 401). Writes must be same-origin JSON.

- `GET /api/admin/leads?status=new&q=text` → `{ leads, counts }` (newest first, max 500)
- `PATCH /api/admin/leads/:id` with `{ "status": "contacted", "notes": "..." }` → `{ lead }`
