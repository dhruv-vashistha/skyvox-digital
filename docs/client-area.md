# Client area (/client)

Clients sign in, schedule leads, and see the leads you ticked for them once the
scheduled time arrives. It runs on the free Workers and D1 plans, with no cron.

## Running it

1. **Admin → Clients**: add the client. You get a private link to send them. It works
   once, for 72 hours, and lets them choose their password. For a forgotten password,
   use "Password reset link". "Block sign-in" signs them out at once.
2. The client signs in and books a time, at least 24 hours ahead, once or repeating.
3. **Admin → Client schedules**: run the lead tool before that time, upload its
   `leads.json` (or a CSV with the same columns), and tick the leads the client may see.
4. At the scheduled time the ticked leads appear for the client. If nothing was ticked
   in time, the client is told the leads are still being checked, and leads show as soon
   as you tick them.

Uploading a newer file updates leads by their `id`. A lead whose content changed is
unticked until you check it again. If a file holds several clients, you choose which
one's leads to add, and only those are uploaded.

## File format

A JSON list (or `{ "leads": [...] }`), or a CSV with a header row. `name` is required.

`id, client, name, kind, priority, state, score, location, need, why, next, value,
deadline, contact, source, first_seen, last_checked, maybe_same_as`

`deadline` is ISO, such as `2027-01-31` or `2027-01-31T17:00:00+05:30`. Other accepted
column names are in `COLUMN_NAMES` in `src/server/admin-clients-page.ts`. `client` and
any column not listed here are stored apart and never sent to the client.

## What a client can see

`VISIBLE_LEADS` in `src/server/portal.ts` is the only rule: the schedule is theirs and
not cancelled, `release_at` has passed, and the lead is ticked. It is checked in the
database on every request, so there is no job that can fail or run early.

## Passwords

The slow hash (PBKDF2, 600,000 rounds) runs in the browser because the free plan allows
10 ms of CPU per request. The Worker stores a salted SHA-256 of the result. See
`src/server/password.ts`. Sign-in attempts are limited in `src/server/portal-session.ts`.
The 10-character minimum is checked in the browser, since the Worker never sees passwords.

## Settings

`MIN_NOTICE_HOURS`, `MAX_RUNS` and `CLIENT_STATUSES` are at the top of
`src/server/portal.ts`. Tables are in `migrations/0002_client_portal.sql`. Merging to
`main` deploys the code but not migrations, so apply the migration first:
`npm run db:migrate:remote`.
