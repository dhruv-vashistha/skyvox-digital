// Admin API for client accounts, their lead schedules, and the leads prepared for them.
// Called by handleAdmin only after the login, same-origin and JSON checks.

import { json } from "./http";
import { normalizeEmail, randomHex, sha256 } from "./password";
import { nowSeconds } from "./portal-session";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SETUP_LINK_HOURS = 72;
const MAX_LEADS_PER_SCHEDULE = 1000;
/** The admin page uploads a file in chunks of this size to stay inside the CPU limit. */
export const UPLOAD_CHUNK = 100;

/** Fields a client may see, with their longest length. Names match the lead tool's leads.json. */
const LEAD_FIELDS = {
  name: 300,
  kind: 60,
  priority: 40,
  state: 40,
  location: 300,
  need: 1000,
  why: 2000,
  next: 1000,
  value: 300,
  deadline: 40,
  contact: 1000,
  source: 1000,
  first_seen: 40,
  last_checked: 40,
  maybe_same_as: 200,
} as const;

const CLIENT_COLUMNS =
  "id, name, company, email, active, created_at, last_login_at, password_hash IS NOT NULL AS has_password, setup_expires_at";

type Body = Record<string, unknown>;

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

/** Returns null when the path isn't one of ours. */
export async function handleAdminClients(request: Request, db: D1Database, path: string): Promise<Response | null> {
  const match = path.match(/^\/api\/admin\/(clients|schedules)(?:\/(\d+))?(\/leads)?$/);
  if (!match) return null;
  const [, resource, idText, leads] = match;
  const id = idText ? Number(idText) : null;
  const method = request.method;

  let body: Body = {};
  if (method !== "GET") {
    const parsed = await request.json().catch(() => null);
    if (!parsed || typeof parsed !== "object") return json({ error: "Invalid JSON" }, 400);
    body = parsed as Body;
  }

  if (resource === "clients" && !leads) {
    if (id === null && method === "GET") return listClients(db);
    if (id === null && method === "POST") return createClient(db, body);
    if (id !== null && method === "PATCH") return updateClient(db, id, body);
  }
  if (resource === "schedules") {
    if (id === null && !leads && method === "GET") return listSchedules(db);
    if (id !== null && leads) {
      if (method === "GET") return listLeads(db, id);
      if (method === "POST") return addLeads(db, id, body);
      if (method === "PATCH") return approveLeads(db, id, body);
      if (method === "DELETE") return deleteUnapproved(db, id);
    }
  }
  return null;
}

async function listClients(db: D1Database): Promise<Response> {
  const { results } = await db.prepare(`SELECT ${CLIENT_COLUMNS} FROM clients ORDER BY name COLLATE NOCASE`).all();
  return json({ clients: results });
}

async function createClient(db: D1Database, body: Body): Promise<Response> {
  const name = text(body.name, 120);
  const company = text(body.company, 160);
  const email = normalizeEmail(text(body.email, 254));
  if (!name) return json({ error: "Add the client's name." }, 400);
  if (!EMAIL_RE.test(email)) return json({ error: "That email doesn't look right." }, 400);

  const link = await newSetupLink();
  const client = await db
    .prepare(
      `INSERT INTO clients (name, company, email, setup_token_hash, setup_expires_at) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT (email) DO NOTHING RETURNING ${CLIENT_COLUMNS}`,
    )
    .bind(name, company || null, email, link.hash, link.expiresAt)
    .first();
  return client
    ? json({ client, setup_token: link.token }, 201)
    : json({ error: "A client with this email already exists." }, 409);
}

/** Only the hash is stored, so the link can be shown once and never read back. */
async function newSetupLink(): Promise<{ token: string; hash: string; expiresAt: number }> {
  const token = randomHex(32);
  return { token, hash: await sha256(token), expiresAt: nowSeconds() + SETUP_LINK_HOURS * 3600 };
}

/** Turns an account on or off, or makes a new one-time link for setting a password. */
async function updateClient(db: D1Database, id: number, body: Body): Promise<Response> {
  if (body.new_link === true) {
    const link = await newSetupLink();
    const client = await db
      .prepare(`UPDATE clients SET setup_token_hash = ?, setup_expires_at = ? WHERE id = ? AND active = 1 RETURNING ${CLIENT_COLUMNS}`)
      .bind(link.hash, link.expiresAt, id)
      .first();
    return client ? json({ client, setup_token: link.token }) : json({ error: "Client not found, or sign-in is blocked." }, 404);
  }
  if (typeof body.active !== "boolean") return json({ error: "Nothing to update" }, 400);
  const [updated] = await db.batch([
    db.prepare(`UPDATE clients SET active = ? WHERE id = ? RETURNING ${CLIENT_COLUMNS}`).bind(body.active ? 1 : 0, id),
    db.prepare("DELETE FROM client_sessions WHERE client_id = ?").bind(id),
  ]);
  const client = updated.results[0];
  return client ? json({ client }) : json({ error: "Client not found" }, 404);
}

async function listSchedules(db: D1Database): Promise<Response> {
  const { results } = await db
    .prepare(
      `SELECT s.id, s.service, s.location, s.details, s.release_at, s.cancelled_at, s.created_at,
         c.name AS client_name, c.company AS client_company, c.email AS client_email,
         (SELECT COUNT(*) FROM client_leads l WHERE l.schedule_id = s.id) AS total,
         (SELECT COUNT(*) FROM client_leads l WHERE l.schedule_id = s.id AND l.approved = 1) AS approved
       FROM lead_schedules s JOIN clients c ON c.id = s.client_id
       ORDER BY s.release_at DESC LIMIT 500`,
    )
    .all();
  return json({ schedules: results });
}

async function listLeads(db: D1Database, scheduleId: number): Promise<Response> {
  const { results } = await db
    .prepare(
      `SELECT l.id, l.data, l.internal, l.approved, st.status FROM client_leads l
       JOIN lead_schedules s ON s.id = l.schedule_id
       LEFT JOIN client_lead_status st ON st.client_id = s.client_id AND st.ref = l.ref
       WHERE l.schedule_id = ? ORDER BY json_extract(l.data, '$.score') DESC, l.id`,
    )
    .bind(scheduleId)
    .all();
  return json({ leads: results });
}

/** Keeps the client-visible fields apart from everything else the file held. */
function cleanLead(input: Body): { ref: string; data: string; internal: string | null } | null {
  const data: Record<string, string | number | null> = {};
  for (const [field, max] of Object.entries(LEAD_FIELDS)) data[field] = text(input[field], max) || null;
  if (!data.name) return null;
  const score = input.score;
  data.score = typeof score === "number" && score >= 0 && score <= 100 ? Math.round(score) : null;
  const ref = text(input.id, 200) || `${data.name}|${data.need ?? ""}|${data.location ?? ""}`.toLowerCase().slice(0, 400);
  const internal = input.internal && typeof input.internal === "object" ? JSON.stringify(input.internal) : "{}";
  return { ref, data: JSON.stringify(data), internal: internal === "{}" || internal.length > 5000 ? null : internal };
}

async function addLeads(db: D1Database, scheduleId: number, body: Body): Promise<Response> {
  if (!Array.isArray(body.leads) || !body.leads.length || body.leads.length > UPLOAD_CHUNK) {
    return json({ error: `Send 1 to ${UPLOAD_CHUNK} leads at a time.` }, 400);
  }
  const schedule = await db
    .prepare("SELECT cancelled_at, (SELECT COUNT(*) FROM client_leads WHERE schedule_id = ?1) AS total FROM lead_schedules WHERE id = ?1")
    .bind(scheduleId)
    .first<{ cancelled_at: number | null; total: number }>();
  if (!schedule) return json({ error: "Schedule not found" }, 404);
  if (schedule.cancelled_at) return json({ error: "The client cancelled this one." }, 409);
  if (schedule.total + body.leads.length > MAX_LEADS_PER_SCHEDULE) {
    return json({ error: `One schedule can hold up to ${MAX_LEADS_PER_SCHEDULE} leads.` }, 409);
  }

  const rows = (body.leads as unknown[])
    .map((lead) => (lead && typeof lead === "object" ? cleanLead(lead as Body) : null))
    .filter((row) => row !== null);

  // Uploading a newer file updates leads already there. One whose content changed is
  // unticked, because admin has only checked the old version.
  await db
    .prepare(
      `INSERT INTO client_leads (schedule_id, ref, data, internal)
       SELECT ?1, json_extract(value, '$.ref'), json_extract(value, '$.data'), json_extract(value, '$.internal')
       FROM json_each(?2) WHERE true
       ON CONFLICT (schedule_id, ref) DO UPDATE SET
         approved = CASE WHEN data = excluded.data THEN approved ELSE 0 END,
         data = excluded.data, internal = excluded.internal`,
    )
    .bind(scheduleId, JSON.stringify(rows))
    .run();
  return json({ ok: true }, 201);
}

async function approveLeads(db: D1Database, scheduleId: number, body: Body): Promise<Response> {
  const ids = body.ids;
  if (!Array.isArray(ids) || ids.length > MAX_LEADS_PER_SCHEDULE || !ids.every(Number.isSafeInteger) || typeof body.approved !== "boolean") {
    return json({ error: "Send ids and approved." }, 400);
  }
  await db
    .prepare("UPDATE client_leads SET approved = ? WHERE schedule_id = ? AND id IN (SELECT value FROM json_each(?))")
    .bind(body.approved ? 1 : 0, scheduleId, JSON.stringify(ids))
    .run();
  return json({ ok: true });
}

async function deleteUnapproved(db: D1Database, scheduleId: number): Promise<Response> {
  const result = await db.prepare("DELETE FROM client_leads WHERE schedule_id = ? AND approved = 0").bind(scheduleId).run();
  return json({ deleted: result.meta.changes });
}
