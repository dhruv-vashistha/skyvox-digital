// The client area: /client (page) and /api/client/* (JSON API).
// Every query is limited to the signed-in client's own id, and leads are returned
// only when they are approved and their scheduled time has passed.

import type { Env } from "./env";
import { html, json, redirect } from "./http";
import { hashStretched, isStretched, verifyStretched } from "./password";
import { portalLoginPage, portalPage, portalSetupPage } from "./portal-page";
import {
  currentClient,
  deleteOtherSessions,
  finishSetup,
  nowSeconds,
  setupEmail,
  signIn,
  signOut,
  type ClientUser,
} from "./portal-session";

/** How far ahead a client must book, so there is time to find and check the leads. */
export const MIN_NOTICE_HOURS = 24;
const MAX_DAYS_AHEAD = 180;
export const MAX_RUNS = 12;
const MAX_UPCOMING = 24;

/** What a client can mark a lead as. The first one is the default. */
export const CLIENT_STATUSES = ["Not contacted", "Contacted", "Quote sent", "Won", "Lost", "Not suitable"];

const LIMITS = { service: 200, location: 160, details: 1000 };

export async function handlePortal(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "");
  const isApi = path.startsWith("/api/client/");
  const db = env.DB;

  if (request.method !== "GET") {
    if (request.headers.get("Origin") !== url.origin) return json({ error: "Bad origin" }, 403);
    if (path === "/client/logout" && request.method === "POST") {
      return redirect("/client/login", await signOut(request, db));
    }
    if (!isApi) return json({ error: "Method not allowed" }, 405);
    if (!request.headers.get("Content-Type")?.includes("application/json")) {
      return json({ error: "Expected JSON" }, 415);
    }
    if (path === "/api/client/login" && request.method === "POST") return login(request, db);
    if (path === "/api/client/setup" && request.method === "POST") return setup(request, db);
  }

  if (path === "/client/setup") return html(portalSetupPage());

  const client = await currentClient(request, db);

  if (path === "/client/login") return client ? redirect("/client") : html(portalLoginPage());
  if (!client) {
    return isApi ? json({ error: "Signed out. Please sign in again." }, 401) : redirect("/client/login");
  }
  if (path === "/client") return html(portalPage(client, { minNoticeHours: MIN_NOTICE_HOURS, maxRuns: MAX_RUNS, statuses: CLIENT_STATUSES }));

  if (path === "/api/client/schedules") {
    if (request.method === "GET") return listSchedules(db, client);
    if (request.method === "POST") return createSchedules(request, db, client);
  }
  if (path === "/api/client/password" && request.method === "POST") return changePassword(request, db, client);

  if (path === "/api/client/leads") {
    if (request.method === "GET") return releasedLeads(db, client);
    if (request.method === "PATCH") return setLeadStatus(request, db, client);
  }

  const match = path.match(/^\/api\/client\/schedules\/(\d+)\/cancel$/);
  if (match && request.method === "POST") return cancelSchedule(db, client, Number(match[1]));

  return json({ error: "Not found" }, 404);
}

async function readBody(request: Request): Promise<Record<string, unknown>> {
  const body = await request.json().catch(() => null);
  return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
}

async function login(request: Request, db: D1Database): Promise<Response> {
  const { email, password } = await readBody(request);
  if (typeof email !== "string" || !email || email.length > 254 || !isStretched(password)) {
    return json({ error: "Wrong email or password." }, 401);
  }
  const result = await signIn(request, db, email, password);
  if ("error" in result) return json({ error: result.error }, result.status);
  const response = json({ ok: true });
  response.headers.set("Set-Cookie", result.cookie);
  return response;
}

/** Without a password, tells the setup page whose link it is. With one, sets it and signs in. */
async function setup(request: Request, db: D1Database): Promise<Response> {
  const { token, password } = await readBody(request);
  const expired = () => json({ error: "This link has expired or was already used. Ask your SkyVox contact for a new one." }, 410);
  if (typeof token !== "string" || !/^[0-9a-f]{64}$/.test(token)) return expired();
  if (password === undefined) {
    const email = await setupEmail(db, token);
    return email ? json({ email }) : expired();
  }
  if (!isStretched(password)) return json({ error: "Please choose a password." }, 400);
  const cookie = await finishSetup(request, db, token, password);
  if (!cookie) return expired();
  const response = json({ ok: true });
  response.headers.set("Set-Cookie", cookie);
  return response;
}

async function changePassword(request: Request, db: D1Database, client: ClientUser): Promise<Response> {
  const { current, next } = await readBody(request);
  if (!isStretched(current) || !isStretched(next)) return json({ error: "Please fill in both passwords." }, 400);
  const row = await db
    .prepare("SELECT password_salt, password_hash FROM clients WHERE id = ?")
    .bind(client.id)
    .first<{ password_salt: string | null; password_hash: string | null }>();
  if (!row?.password_salt || !row.password_hash || !(await verifyStretched(current, row.password_salt, row.password_hash))) {
    return json({ error: "Your current password isn't right." }, 400);
  }
  const { salt, hash } = await hashStretched(next);
  await db.prepare("UPDATE clients SET password_salt = ?, password_hash = ? WHERE id = ?").bind(salt, hash, client.id).run();
  await deleteOtherSessions(request, db, client.id);
  return json({ ok: true });
}

async function listSchedules(db: D1Database, client: ClientUser): Promise<Response> {
  // lead_count stays 0 until the scheduled time, so nothing about unreleased leads leaks.
  const { results } = await db
    .prepare(
      `SELECT s.id, s.service, s.location, s.details, s.release_at, s.cancelled_at,
         CASE WHEN s.cancelled_at IS NULL AND s.release_at <= ?2
           THEN (SELECT COUNT(*) FROM client_leads l WHERE l.schedule_id = s.id AND l.approved = 1)
           ELSE 0 END AS lead_count
       FROM lead_schedules s WHERE s.client_id = ?1 ORDER BY s.release_at DESC LIMIT 200`,
    )
    .bind(client.id, nowSeconds())
    .all();
  return json({ schedules: results, now: nowSeconds() });
}

async function createSchedules(request: Request, db: D1Database, client: ClientUser): Promise<Response> {
  const body = await readBody(request);
  const text = (key: keyof typeof LIMITS) => (typeof body[key] === "string" ? (body[key] as string).trim() : "");
  const service = text("service");
  const location = text("location");
  const details = text("details");
  if (!service) return json({ error: "Tell us what you want leads for." }, 400);
  if (!location) return json({ error: "Tell us which area to look in." }, 400);
  for (const key of Object.keys(LIMITS) as (keyof typeof LIMITS)[]) {
    if (text(key).length > LIMITS[key]) return json({ error: "One of the answers is too long." }, 400);
  }

  const now = nowSeconds();
  const times = body.release_at;
  // Five minutes of slack for the time it takes to fill in the form.
  const earliest = now + MIN_NOTICE_HOURS * 3600 - 300;
  const latest = now + MAX_DAYS_AHEAD * 86400;
  if (!Array.isArray(times) || !times.length || times.length > MAX_RUNS || !times.every(Number.isSafeInteger)) {
    return json({ error: "Please pick a date and time." }, 400);
  }
  if (new Set(times).size !== times.length) return json({ error: "Each date can only be used once." }, 400);
  if (times.some((t) => t < earliest)) {
    return json({ error: `Please pick a time at least ${MIN_NOTICE_HOURS} hours from now.` }, 400);
  }
  if (times.some((t) => t > latest)) {
    return json({ error: `Please keep every date within the next ${MAX_DAYS_AHEAD} days.` }, 400);
  }

  const result = await db
    .prepare(
      `INSERT INTO lead_schedules (client_id, service, location, details, release_at)
       SELECT ?1, ?2, ?3, ?4, value FROM json_each(?5)
       WHERE (SELECT COUNT(*) FROM lead_schedules WHERE client_id = ?1 AND cancelled_at IS NULL AND release_at > ?6)
         + ?7 <= ?8`,
    )
    .bind(client.id, service, location, details || null, JSON.stringify(times), now, times.length, MAX_UPCOMING)
    .run();
  if (!result.meta.changes) {
    return json({ error: `You can have up to ${MAX_UPCOMING} upcoming dates. Cancel some first.` }, 409);
  }
  return json({ ok: true }, 201);
}

async function cancelSchedule(db: D1Database, client: ClientUser, id: number): Promise<Response> {
  const now = nowSeconds();
  const row = await db
    .prepare(
      `UPDATE lead_schedules SET cancelled_at = ?1
       WHERE id = ?2 AND client_id = ?3 AND cancelled_at IS NULL AND release_at > ?1 RETURNING id`,
    )
    .bind(now, id, client.id)
    .first();
  return row ? json({ ok: true }) : json({ error: "This one can't be cancelled any more." }, 409);
}

/** Leads this client may see: ticked by admin, not cancelled, and past their scheduled time. */
const VISIBLE_LEADS = `client_leads l JOIN lead_schedules s ON s.id = l.schedule_id
  WHERE s.client_id = ?1 AND s.cancelled_at IS NULL AND s.release_at <= ?2 AND l.approved = 1`;

async function releasedLeads(db: D1Database, client: ClientUser): Promise<Response> {
  // When a lead was in several runs, only the newest version is sent. `data` stays a JSON
  // string for the browser to parse, which keeps this request well inside the CPU limit.
  const { results } = await db
    .prepare(
      `SELECT v.ref, v.data, COALESCE(st.status, ?3) AS status FROM (
         SELECT l.ref, l.data, ROW_NUMBER() OVER (PARTITION BY l.ref ORDER BY s.release_at DESC, l.id DESC) AS version
         FROM ${VISIBLE_LEADS}
       ) v LEFT JOIN client_lead_status st ON st.client_id = ?1 AND st.ref = v.ref
       WHERE v.version = 1 LIMIT 2000`,
    )
    .bind(client.id, nowSeconds(), CLIENT_STATUSES[0])
    .all();
  return json({ leads: results });
}

async function setLeadStatus(request: Request, db: D1Database, client: ClientUser): Promise<Response> {
  const { ref, status } = await readBody(request);
  if (typeof ref !== "string" || typeof status !== "string" || !CLIENT_STATUSES.includes(status)) {
    return json({ error: "Unknown status" }, 400);
  }
  const result = await db
    .prepare(
      `INSERT INTO client_lead_status (client_id, ref, status, updated_at)
       SELECT ?1, ?3, ?4, ?2 WHERE EXISTS (SELECT 1 FROM ${VISIBLE_LEADS} AND l.ref = ?3)
       ON CONFLICT (client_id, ref) DO UPDATE SET status = excluded.status, updated_at = excluded.updated_at`,
    )
    .bind(client.id, nowSeconds(), ref, status)
    .run();
  return result.meta.changes ? json({ ok: true }) : json({ error: "Lead not found" }, 404);
}
