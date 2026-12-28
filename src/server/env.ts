/** Bindings, vars and secrets available to the Worker (see wrangler.jsonc). */
export interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
  /** Website photos added in /admin/photos. */
  PHOTOS: KVNamespace;
  /** Cloudflare Email Sending binding. Optional until the domain is onboarded. */
  EMAIL?: SendEmail;
  LEAD_NOTIFY_TO?: string;
  LEAD_NOTIFY_FROM?: string;
  /** Secrets for the Google Sheet log and alert (see docs/enquiry-alerts.md). Off until both are set. */
  LEAD_WEBHOOK_URL?: string;
  LEAD_WEBHOOK_SECRET?: string;
  /** Secret: `npx wrangler secret put TURNSTILE_SECRET_KEY`. */
  TURNSTILE_SECRET_KEY?: string;
  /** Secret: deploy hook that rebuilds the site on Publish (see docs/site-content.md). */
  DEPLOY_HOOK_URL?: string;
  /** Secrets for the /admin login (see docs/admin-setup.md). /admin stays locked until both are set. */
  ADMIN_EMAIL?: string;
  ADMIN_PASSWORD?: string;
  /** Local only: "true" in .dev.vars skips the /admin login on localhost. */
  ADMIN_DEV_BYPASS?: string;
}
