// Internal admin area: /admin (leads inbox UI) and /api/admin/* (JSON API).
// Every route here requires a valid Cloudflare Access login (see access.ts).
// Built so Clients and Projects can be added later as more sections and tables.

import { verifyAccess } from "./access";
import { adminPage } from "./admin-page";

/** What /admin needs from the Worker env. The shared Env in env.ts satisfies this. */
export interface AdminEnv {
  DB?: D1Database;
  /** Your Zero Trust team domain, e.g. "skyvox.cloudflareaccess.com". */
  ACCESS_TEAM_DOMAIN?: string;
  /** Application Audience (AUD) tag of the Access application that covers /admin. */
  ACCESS_AUD?: string;
  /** Set to "true" in .dev.vars only, to skip the login check on localhost. */
  ADMIN_DEV_BYPASS?: string;
}

export const LEAD_STATUSES = ["new", "contacted", "won", "lost"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

const NO_STORE = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "same-origin",
};

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...NO_STORE },
  });
}

function isStatus(value: unknown): value is LeadStatus {
  return typeof value === "string" && (LEAD_STATUSES as readonly string[]).includes(value);
}

export async function handleAdmin(request: Request, env: AdminEnv): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";

  const user = await verifyAccess(request, env);
  if (!user) {
    return new Response("Not authorised. Sign in through Cloudflare Access to use the admin area.", {
      status: 403,
      headers: { "Content-Type": "text/plain; charset=utf-8", ...NO_STORE },
    });
  }

  if (path === "/admin" && request.method === "GET") {
    return new Response(adminPage(user.email), {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Content-Security-Policy":
          "default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; connect-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
        ...NO_STORE,
      },
    });
  }

  if (!path.startsWith("/api/admin/")) return json({ error: "Not found" }, 404);

  // Writes must come from the admin page itself.
  if (request.method !== "GET") {
    const origin = request.headers.get("Origin");
    if (origin !== url.origin) return json({ error: "Bad origin" }, 403);
    if (!request.headers.get("Content-Type")?.includes("application/json")) {
      return json({ error: "Expected JSON" }, 415);
    }
  }

  if (!env.DB) return json({ error: "The leads database is not connected yet." }, 503);

  if (path === "/api/admin/leads" && request.method === "GET") {
    return listLeads(env, url);
  }

  const match = path.match(/^\/api\/admin\/leads\/(\d+)$/);
  if (match && request.method === "PATCH") {
    return updateLead(env, Number(match[1]), request);
  }

  return json({ error: "Not found" }, 404);
}

async function listLeads(env: AdminEnv, url: URL): Promise<Response> {
  const status = url.searchParams.get("status");
  const q = (url.searchParams.get("q") || "").trim().slice(0, 100);

  const where: string[] = [];
  const params: unknown[] = [];
  if (isStatus(status)) {
    where.push("status = ?");
    params.push(status);
  }
  if (q) {
    const cols = ["name", "email", "company", "message"];
    where.push(`(${cols.map((c) => `${c} LIKE ? ESCAPE '\\'`).join(" OR ")})`);
    const like = `%${q.replace(/[\\%_]/g, (c) => "\\" + c)}%`;
    params.push(like, like, like, like);
  }
  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const sql = `SELECT id, name, email, company, service, budget, message, source, status, notes, created_at, updated_at
    FROM leads ${whereSql} ORDER BY created_at DESC, id DESC LIMIT 500`;

  const db = env.DB!;
  const [rows, counts] = await db.batch([
    db.prepare(sql).bind(...params),
    db.prepare("SELECT status, COUNT(*) AS n FROM leads GROUP BY status"),
  ]);

  const totals: Record<string, number> = { all: 0 };
  for (const s of LEAD_STATUSES) totals[s] = 0;
  for (const row of (counts.results ?? []) as { status: string; n: number }[]) {
    totals[row.status] = row.n;
    totals.all += row.n;
  }

  return json({ leads: rows.results ?? [], counts: totals });
}

async function updateLead(env: AdminEnv, id: number, request: Request): Promise<Response> {
  let body: { status?: unknown; notes?: unknown };
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }

  const sets: string[] = [];
  const params: unknown[] = [];
  if (body.status !== undefined) {
    if (!isStatus(body.status)) return json({ error: "Unknown status" }, 400);
    sets.push("status = ?");
    params.push(body.status);
  }
  if (body.notes !== undefined) {
    if (typeof body.notes !== "string" || body.notes.length > 5000) {
      return json({ error: "Notes must be text under 5000 characters" }, 400);
    }
    sets.push("notes = ?");
    params.push(body.notes);
  }
  if (!sets.length) return json({ error: "Nothing to update" }, 400);

  sets.push("updated_at = datetime('now')");
  const lead = await env.DB!.prepare(
    `UPDATE leads SET ${sets.join(", ")} WHERE id = ?
     RETURNING id, name, email, company, service, budget, message, source, status, notes, created_at, updated_at`
  )
    .bind(...params, id)
    .first();

  if (!lead) return json({ error: "Lead not found" }, 404);
  return json({ lead });
}
