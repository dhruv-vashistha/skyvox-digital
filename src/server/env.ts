/** Bindings, vars and secrets available to the Worker (see wrangler.jsonc). */
export interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
  /** Cloudflare Email Sending binding. Optional until the domain is onboarded. */
  EMAIL?: SendEmail;
  LEAD_NOTIFY_TO?: string;
  LEAD_NOTIFY_FROM?: string;
  /** Secret: `npx wrangler secret put TURNSTILE_SECRET_KEY`. */
  TURNSTILE_SECRET_KEY?: string;
}
