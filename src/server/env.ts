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
  /** /admin login (see docs/admin-setup.md). /admin stays locked until both are set. */
  ACCESS_TEAM_DOMAIN?: string;
  ACCESS_AUD?: string;
  /** Local only: "true" in .dev.vars skips the /admin login check on localhost. */
  ADMIN_DEV_BYPASS?: string;
}
