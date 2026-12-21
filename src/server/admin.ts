// Internal admin area: /admin (leads inbox UI) and /api/admin/* (JSON API).
// Every route except the login page needs a signed-in session (see session.ts).
// Built so Clients and Projects can be added later as more sections and tables.

import { adminPage, loginPage } from "./admin-page";
import {
  checkCredentials,
  clearSessionCookie,
  createSessionCookie,
  loginConfigured,
  verifySession,
  type SessionEnv,
} from "./session";

/** What /admin needs from the Worker env. The shared Env in env.ts satisfies this. */
export interface AdminEnv extends SessionEnv {
  DB?: D1Database;
  /** Set to "true" in .dev.vars only, to skip the login on localhost. */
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

const PAGE_CSP =
  "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; connect-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'self'; frame-ancestors 'none'";

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...NO_STORE },
  });
}

function html(body: string, status = 200, extra: Record<string, string> = {}): Response {
  return new Response(body, {
    status,
    headers: { "Content-Type": "text/html; charset=utf-8", "Content-Security-Policy": PAGE_CSP, ...NO_STORE, ...extra },
  });
}

function redirect(to: string, cookie?: string): Response {
  const headers: Record<string, string> = { Location: to, ...NO_STORE };
  if (cookie) headers["Set-Cookie"] = cookie;
  return new Response(null, { status: 303, headers });
}

function isStatus(value: unknown): value is LeadStatus {
  return typeof value === "string" && (LEAD_STATUSES as readonly string[]).includes(value);
}

async function currentUser(request: Request, env: AdminEnv): Promise<{ email: string } | null> {
  if (env.ADMIN_DEV_BYPASS === "true" && new URL(request.url).hostname === "localhost") {
    return { email: "dev@localhost" };
  }
  return verifySession(request, env);
}

export async function handleAdmin(request: Request, env: AdminEnv): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const sameOrigin = request.headers.get("Origin") === url.origin;

  if (path === "/admin/login") {
    if (request.method === "GET") {
      if (await currentUser(request, env)) return redirect("/admin");
      return html(loginPage(loginConfigured(env) ? "" : "Login isn't set up yet. Add the ADMIN_EMAIL and ADMIN_PASSWORD secrets to the Worker."));
    }
    if (request.method === "POST") {
      if (!sameOrigin) return html(loginPage("Please try again from the login page."), 403);
      const form = await request.formData().catch(() => null);
      const email = String(form?.get("email") ?? "").slice(0, 200);
      const password = String(form?.get("password") ?? "").slice(0, 200);
      if (await checkCredentials(env, email, password)) {
        return redirect("/admin", await createSessionCookie(request, env));
      }
      // Slow down guessing.
      await new Promise((r) => setTimeout(r, 1500));
      return html(loginPage("Wrong email or password."), 401);
    }
    return json({ error: "Method not allowed" }, 405);
  }

  if (path === "/admin/logout" && request.method === "POST") {
    if (!sameOrigin) return json({ error: "Bad origin" }, 403);
    return redirect("/admin/login", clearSessionCookie(request));
  }

  const user = await currentUser(request, env);
  if (!user) {
    if (path.startsWith("/api/admin/")) return json({ error: "Signed out. Reload the page to sign in again." }, 401);
    return redirect("/admin/login");
  }

  if (path === "/admin" && request.method === "GET") {
    return html(adminPage(user.email));
  }

  if (!path.startsWith("/api/admin/")) return json({ error: "Not found" }, 404);

  // Writes must come from the admin page itself.
  if (request.method !== "GET") {
    if (!sameOrigin) return json({ error: "Bad origin" }, 403);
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
