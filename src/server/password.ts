// Client passwords.
//
// The slow part of password hashing (PBKDF2) runs in the browser, because the free
// Workers plan allows only 10 ms of CPU per request, too little for a safe hash.
// The browser sends the PBKDF2 result, and the Worker stores only a salted SHA-256
// of it. So:
// - a leaked database still costs an attacker 600,000 PBKDF2 rounds per guess;
// - the stored value can't be replayed to sign in, since it is a hash of what is sent;
// - the Worker never sees anyone's actual password.
// The email is the PBKDF2 salt, so changing a client's email needs a new password.

import { safeEqual, toHex } from "./session";

const enc = new TextEncoder();

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** True for the 32-byte hex value that stretchPassword() produces in the browser. */
export function isStretched(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f]{64}$/.test(value);
}

export function randomHex(bytes: number): string {
  return toHex(crypto.getRandomValues(new Uint8Array(bytes)).buffer);
}

export async function sha256(value: string): Promise<string> {
  return toHex(await crypto.subtle.digest("SHA-256", enc.encode(value)));
}

export async function hashStretched(stretched: string): Promise<{ salt: string; hash: string }> {
  const salt = randomHex(16);
  return { salt, hash: await sha256(`${salt}:${stretched}`) };
}

export async function verifyStretched(stretched: string, salt: string, hash: string): Promise<boolean> {
  return safeEqual(await sha256(`${salt}:${stretched}`), hash);
}

/** Browser code. Included in the client area pages. */
export const STRETCH_SCRIPT = String.raw`
  async function stretchPassword(email, password) {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey("raw", enc.encode(password.normalize("NFKC")), "PBKDF2", false, ["deriveBits"]);
    const salt = enc.encode("skyvox-client:" + email.trim().toLowerCase());
    const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: 600000 }, key, 256);
    return [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }
`;
