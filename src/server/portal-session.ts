// Sign-in for the client area. Sessions are rows in D1, so disabling a client or
// resetting a password signs them out at once.

import { hashStretched, normalizeEmail, randomHex, sha256, verifyStretched } from "./password";
import { cookieAttrs, readCookie } from "./session";

const COOKIE = "skyvox_client";
const SESSION_SECONDS = 14 * 24 * 60 * 60;

const ATTEMPT_WINDOW = 15 * 60;
/** Sign-in attempts allowed per window: from one address for one account, one address, one account. */
const ATTEMPT_LIMITS = { pair: 10, ip: 40, email: 100 };

export interface ClientUser {
  id: number;
  name: string;
  company: string | null;
  email: string;
}

export const nowSeconds = () => Math.floor(Date.now() / 1000);

// Lax, not Strict, so a link to the client area sent by email or WhatsApp opens signed in.
function sessionCookie(request: Request, value: string, maxAge: number): string {
  return `${COOKIE}=${value}; Max-Age=${maxAge}; ${cookieAttrs(request, "Lax")}`;
}

async function sessionHash(request: Request): Promise<string | null> {
  const token = readCookie(request, COOKIE);
  return token && /^[0-9a-f]{64}$/.test(token) ? sha256(token) : null;
}

export async function currentClient(request: Request, db: D1Database): Promise<ClientUser | null> {
  const hash = await sessionHash(request);
  if (!hash) return null;
  return db
    .prepare(
      `SELECT c.id, c.name, c.company, c.email FROM client_sessions s JOIN clients c ON c.id = s.client_id
       WHERE s.token_hash = ? AND s.expires_at > ? AND c.active = 1`,
    )
    .bind(hash, nowSeconds())
    .first<ClientUser>();
}

export async function signIn(
  request: Request,
  db: D1Database,
  rawEmail: string,
  stretched: string,
): Promise<{ cookie: string } | { error: string; status: number }> {
  const email = normalizeEmail(rawEmail);
  const ip = request.headers.get("CF-Connecting-IP") ?? "local";
  const now = nowSeconds();
  const keys = { pair: `pair:${ip}:${email}`, ip: `ip:${ip}`, email: `email:${email}` };

  // Count this attempt before checking it, so parallel guesses can't slip past the limit.
  const count = "SELECT COUNT(*) AS n FROM client_login_attempts WHERE key = ? AND at > ?";
  const results = await db.batch<{ n: number }>([
    db.prepare("DELETE FROM client_login_attempts WHERE at <= ?").bind(now - ATTEMPT_WINDOW),
    db
      .prepare("INSERT INTO client_login_attempts (key, at) VALUES (?1, ?4), (?2, ?4), (?3, ?4)")
      .bind(keys.pair, keys.ip, keys.email, now),
    db.prepare(count).bind(keys.pair, now - ATTEMPT_WINDOW),
    db.prepare(count).bind(keys.ip, now - ATTEMPT_WINDOW),
    db.prepare(count).bind(keys.email, now - ATTEMPT_WINDOW),
  ]);
  const [pair, byIp, byEmail] = results.slice(2).map((r) => r.results[0].n);
  if (pair > ATTEMPT_LIMITS.pair || byIp > ATTEMPT_LIMITS.ip || byEmail > ATTEMPT_LIMITS.email) {
    return { error: "Too many attempts. Please wait 15 minutes and try again.", status: 429 };
  }

  const client = await db
    .prepare("SELECT id, password_salt, password_hash FROM clients WHERE email = ? AND active = 1")
    .bind(email)
    .first<{ id: number; password_salt: string | null; password_hash: string | null }>();
  if (!client?.password_salt || !client.password_hash || !(await verifyStretched(stretched, client.password_salt, client.password_hash))) {
    return { error: "Wrong email or password.", status: 401 };
  }

  await db.prepare("DELETE FROM client_login_attempts WHERE key = ?").bind(keys.pair).run();
  return { cookie: await startSession(request, db, client.id) };
}

/** Starts a session for a client who has just proved who they are, and returns its cookie. */
async function startSession(request: Request, db: D1Database, clientId: number): Promise<string> {
  const token = randomHex(32);
  const now = nowSeconds();
  await db.batch([
    db.prepare("DELETE FROM client_sessions WHERE expires_at <= ?").bind(now),
    db
      .prepare("INSERT INTO client_sessions (token_hash, client_id, expires_at) VALUES (?, ?, ?)")
      .bind(await sha256(token), clientId, now + SESSION_SECONDS),
    db.prepare("UPDATE clients SET last_login_at = ? WHERE id = ?").bind(now, clientId),
  ]);
  return sessionCookie(request, token, SESSION_SECONDS);
}

/** The email a one-time setup link belongs to, or null if the link is used, expired or blocked. */
export async function setupEmail(db: D1Database, token: string): Promise<string | null> {
  return db
    .prepare("SELECT email FROM clients WHERE setup_token_hash = ? AND setup_expires_at > ? AND active = 1")
    .bind(await sha256(token), nowSeconds())
    .first<string>("email");
}

/** Uses up a setup link: saves the password, signs out every old session and signs this browser in. */
export async function finishSetup(request: Request, db: D1Database, token: string, stretched: string): Promise<string | null> {
  const { salt, hash } = await hashStretched(stretched);
  const id = await db
    .prepare(
      `UPDATE clients SET password_salt = ?, password_hash = ?, setup_token_hash = NULL, setup_expires_at = NULL
       WHERE setup_token_hash = ? AND setup_expires_at > ? AND active = 1 RETURNING id`,
    )
    .bind(salt, hash, await sha256(token), nowSeconds())
    .first<number>("id");
  if (id === null) return null;
  await db.prepare("DELETE FROM client_sessions WHERE client_id = ?").bind(id).run();
  return startSession(request, db, id);
}

/** Ends this browser's session and returns the cookie that clears it. */
export async function signOut(request: Request, db: D1Database): Promise<string> {
  const hash = await sessionHash(request);
  if (hash) await db.prepare("DELETE FROM client_sessions WHERE token_hash = ?").bind(hash).run();
  return sessionCookie(request, "", 0);
}

/** Signs a client out everywhere except in the browser that made this request. */
export async function deleteOtherSessions(request: Request, db: D1Database, clientId: number): Promise<void> {
  await db
    .prepare("DELETE FROM client_sessions WHERE client_id = ? AND token_hash <> ?")
    .bind(clientId, (await sessionHash(request)) ?? "")
    .run();
}
