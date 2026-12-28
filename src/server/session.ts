// Built-in /admin login: one email + password, both stored as Worker secrets.
// A successful login sets a signed, HttpOnly session cookie. The signing key is
// derived from the password, so changing ADMIN_PASSWORD signs everyone out.

export const SESSION_COOKIE = "skyvox_admin";
const SESSION_SECONDS = 12 * 60 * 60;

export interface SessionEnv {
  /** Secret: the only email allowed to sign in. */
  ADMIN_EMAIL?: string;
  /** Secret: the admin password (use a long random one). */
  ADMIN_PASSWORD?: string;
}

const enc = new TextEncoder();

export function loginConfigured(env: SessionEnv): boolean {
  return Boolean(env.ADMIN_EMAIL && env.ADMIN_PASSWORD && env.ADMIN_PASSWORD.length >= 12);
}

async function hmacKey(password: string): Promise<CryptoKey> {
  const raw = await crypto.subtle.digest("SHA-256", enc.encode(`skyvox-admin-session:${password}`));
  return crypto.subtle.importKey("raw", raw, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
}

export function toHex(buf: ArrayBuffer): string {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Constant-time string comparison (both sides are hashed first so lengths match). */
export async function safeEqual(a: string, b: string): Promise<boolean> {
  const [ha, hb] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(a)),
    crypto.subtle.digest("SHA-256", enc.encode(b)),
  ]);
  const x = new Uint8Array(ha);
  const y = new Uint8Array(hb);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

async function sign(env: SessionEnv, email: string, exp: number): Promise<string> {
  const key = await hmacKey(env.ADMIN_PASSWORD!);
  return toHex(await crypto.subtle.sign("HMAC", key, enc.encode(`admin|${email}|${exp}`)));
}

export async function checkCredentials(env: SessionEnv, email: string, password: string): Promise<boolean> {
  if (!loginConfigured(env)) return false;
  const emailOk = await safeEqual(email.trim().toLowerCase(), env.ADMIN_EMAIL!.trim().toLowerCase());
  const passOk = await safeEqual(password, env.ADMIN_PASSWORD!);
  return emailOk && passOk;
}

export function readCookie(request: Request, name: string): string | null {
  const header = request.headers.get("Cookie") || "";
  for (const part of header.split(/;\s*/)) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i) === name) return part.slice(i + 1);
  }
  return null;
}

export function cookieAttrs(request: Request, sameSite: "Strict" | "Lax" = "Strict"): string {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `Path=/; HttpOnly; SameSite=${sameSite}${secure}`;
}

export async function createSessionCookie(request: Request, env: SessionEnv): Promise<string> {
  const email = env.ADMIN_EMAIL!.trim().toLowerCase();
  const exp = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  const sig = await sign(env, email, exp);
  return `${SESSION_COOKIE}=${exp}.${sig}; Max-Age=${SESSION_SECONDS}; ${cookieAttrs(request)}`;
}

export function clearSessionCookie(request: Request): string {
  return `${SESSION_COOKIE}=; Max-Age=0; ${cookieAttrs(request)}`;
}

/** Returns { email } for a valid, unexpired session cookie, or null. */
export async function verifySession(request: Request, env: SessionEnv): Promise<{ email: string } | null> {
  if (!loginConfigured(env)) return null;
  const value = readCookie(request, SESSION_COOKIE);
  const match = value?.match(/^(\d{1,12})\.([0-9a-f]{64})$/);
  if (!match) return null;
  const exp = Number(match[1]);
  if (exp < Math.floor(Date.now() / 1000)) return null;
  const email = env.ADMIN_EMAIL!.trim().toLowerCase();
  const expected = await sign(env, email, exp);
  return (await safeEqual(match[2], expected)) ? { email } : null;
}
