// Verifies the Cloudflare Access JWT that Access adds to every request it lets through.
// Access does the login; this check makes sure /admin can't be reached by skipping Access
// (for example through a URL that Access doesn't cover).

interface AccessEnv {
  ACCESS_TEAM_DOMAIN?: string;
  ACCESS_AUD?: string;
  ADMIN_DEV_BYPASS?: string;
}

type Jwk = JsonWebKey & { kid?: string };

const certCache: { keys: Jwk[] | null; fetchedAt: number; domain: string | null } = {
  keys: null,
  fetchedAt: 0,
  domain: null,
};
const CERT_TTL_MS = 60 * 60 * 1000;

function b64urlDecode(str: string): Uint8Array {
  const pad = str.length % 4 === 0 ? "" : "=".repeat(4 - (str.length % 4));
  const bin = atob(str.replace(/-/g, "+").replace(/_/g, "/") + pad);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

function teamOrigin(teamDomain: string): string {
  const d = teamDomain.replace(/^https?:\/\//, "").replace(/\/+$/, "");
  return `https://${d}`;
}

async function getKeys(teamDomain: string, force = false): Promise<Jwk[]> {
  const fresh = Date.now() - certCache.fetchedAt < CERT_TTL_MS;
  if (!force && certCache.keys && fresh && certCache.domain === teamDomain) return certCache.keys;
  const res = await fetch(`${teamOrigin(teamDomain)}/cdn-cgi/access/certs`);
  if (!res.ok) throw new Error(`Could not load Access certs (${res.status})`);
  const { keys } = (await res.json()) as { keys: Jwk[] };
  certCache.keys = keys;
  certCache.fetchedAt = Date.now();
  certCache.domain = teamDomain;
  return keys;
}

/**
 * Returns { email } for a valid Access token, or null.
 * Needs env.ACCESS_TEAM_DOMAIN (e.g. "skyvox.cloudflareaccess.com") and env.ACCESS_AUD
 * (the Application Audience tag from the Access application).
 */
export async function verifyAccess(
  request: Request,
  env: AccessEnv
): Promise<{ email: string } | null> {
  if (env.ADMIN_DEV_BYPASS === "true" && new URL(request.url).hostname === "localhost") {
    return { email: "dev@localhost" };
  }
  if (!env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) return null;

  const token = request.headers.get("Cf-Access-Jwt-Assertion");
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  let header: { alg?: string; kid?: string };
  let payload: { aud?: string | string[]; iss?: string; exp?: number; nbf?: number; email?: string; common_name?: string };
  try {
    header = JSON.parse(new TextDecoder().decode(b64urlDecode(parts[0])));
    payload = JSON.parse(new TextDecoder().decode(b64urlDecode(parts[1])));
  } catch {
    return null;
  }
  if (header.alg !== "RS256") return null;

  let keys = await getKeys(env.ACCESS_TEAM_DOMAIN);
  let jwk = keys.find((k) => k.kid === header.kid);
  if (!jwk) {
    keys = await getKeys(env.ACCESS_TEAM_DOMAIN, true);
    jwk = keys.find((k) => k.kid === header.kid);
  }
  if (!jwk) return null;

  const key = await crypto.subtle.importKey(
    "jwk",
    jwk,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["verify"]
  );
  const ok = await crypto.subtle.verify(
    "RSASSA-PKCS1-v1_5",
    key,
    b64urlDecode(parts[2]),
    new TextEncoder().encode(`${parts[0]}.${parts[1]}`)
  );
  if (!ok) return null;

  const now = Math.floor(Date.now() / 1000);
  const aud = Array.isArray(payload.aud) ? payload.aud : [payload.aud ?? ""];
  if (!aud.includes(env.ACCESS_AUD)) return null;
  if (payload.iss !== teamOrigin(env.ACCESS_TEAM_DOMAIN)) return null;
  if (typeof payload.exp !== "number" || payload.exp < now) return null;
  if (typeof payload.nbf === "number" && payload.nbf > now + 60) return null;

  return { email: payload.email || payload.common_name || "unknown" };
}
