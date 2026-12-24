import type { Env } from "./env";

export type WebhookLead = {
  id: number;
  name: string;
  email: string;
  company: string | null;
  service: string | null;
  budget: string | null;
  message: string;
};

const RETRY_DELAYS_MS = [0, 1000, 3000];
const TIMEOUT_MS = 8000;

/**
 * Sends a saved lead to the Google Sheet script (integrations/enquiry-sheet.gs), which logs it and
 * emails the team. Does nothing until both secrets are set. The script ignores repeats of a lead id.
 */
export async function sendLeadToSheet(env: Env, lead: WebhookLead): Promise<void> {
  if (!env.LEAD_WEBHOOK_URL || !env.LEAD_WEBHOOK_SECRET) return;

  const body = JSON.stringify({ secret: env.LEAD_WEBHOOK_SECRET, lead });
  let lastError: unknown;
  for (const delay of RETRY_DELAYS_MS) {
    if (delay) await new Promise((resolve) => setTimeout(resolve, delay));
    try {
      const res = await fetch(env.LEAD_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      // Apps Script answers 200 even for its own errors, so check the body as well.
      const reply = (await res.json()) as { ok?: boolean; error?: string };
      if (res.ok && reply.ok) return;
      lastError = new Error(reply.error ?? `HTTP ${res.status}`);
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError;
}
