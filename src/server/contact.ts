import type { Env } from "./env";
import { sendLeadToSheet } from "./lead-webhook";
import { BUDGETS, SERVICES } from "../lib/lead-options";

const SOURCE = "website-contact-form";
const TURNSTILE_VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

const LIMITS = { name: 120, email: 254, company: 160, message: 5000 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Lead = {
  name: string;
  email: string;
  company: string | null;
  service: string | null;
  budget: string | null;
  message: string;
};

function json(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

function field(form: FormData, key: string): string {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

/** Validates the submitted form. Returns the cleaned lead or field-level errors. */
export function parseLead(form: FormData): { lead: Lead } | { errors: Record<string, string> } {
  const name = field(form, "name");
  const email = field(form, "email");
  const phone = field(form, "phone");
  const company = field(form, "company");
  const service = field(form, "service");
  const budget = field(form, "budget");
  const message = field(form, "message");
  const errors: Record<string, string> = {};

  if (!name) errors.name = "Please tell us your name.";
  else if (name.length > LIMITS.name) errors.name = "That name is too long.";

  if (!email) errors.email = "Please add your email so we can reply.";
  else if (email.length > LIMITS.email || !EMAIL_RE.test(email)) errors.email = "That email doesn't look right.";

  // Spaces, dashes, brackets and a leading + are fine.
  if (phone && !/^\+?\d{8,15}$/.test(phone.replace(/[\s().-]/g, ""))) errors.phone = "Please check that number.";

  if (company.length > LIMITS.company) errors.company = "That company name is too long.";
  if (service && !(SERVICES as readonly string[]).includes(service)) errors.service = "Please pick a service from the list.";
  if (budget && !(BUDGETS as readonly string[]).includes(budget)) errors.budget = "Please pick a budget from the list.";

  if (message.length < 10) errors.message = "Please tell us a little more (at least 10 characters).";
  else if (message.length > LIMITS.message) errors.message = "Please keep your message under 5,000 characters.";

  if (Object.keys(errors).length) return { errors };
  return {
    lead: {
      name,
      email,
      company: company || null,
      service: service || null,
      budget: budget || null,
      // Kept in the message so the inbox, the sheet and the alert email all show it.
      message: phone ? `WhatsApp: ${phone}\n\n${message}` : message,
    },
  };
}

async function verifyTurnstile(token: string, secret: string, ip: string | null): Promise<boolean> {
  const body = new FormData();
  body.append("secret", secret);
  body.append("response", token);
  if (ip) body.append("remoteip", ip);
  body.append("idempotency_key", crypto.randomUUID());

  const res = await fetch(TURNSTILE_VERIFY_URL, { method: "POST", body });
  if (!res.ok) return false;
  const outcome = (await res.json()) as { success?: boolean };
  return outcome.success === true;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function notifyAgency(env: Env, lead: Lead, id: number | null): Promise<void> {
  if (!env.EMAIL || !env.LEAD_NOTIFY_TO || !env.LEAD_NOTIFY_FROM) return;

  const rows: [string, string | null][] = [
    ["Name", lead.name],
    ["Email", lead.email],
    ["Company", lead.company],
    ["Service", lead.service],
    ["Budget", lead.budget],
  ];
  const text = [
    `New enquiry from the website${id ? ` (lead #${id})` : ""}`,
    "",
    ...rows.map(([label, value]) => `${label}: ${value ?? "—"}`),
    "",
    lead.message,
  ].join("\n");
  const html = `
    <h2 style="font-family:sans-serif">New website enquiry${id ? ` #${id}` : ""}</h2>
    <table style="font-family:sans-serif;border-collapse:collapse">
      ${rows
        .map(
          ([label, value]) =>
            `<tr><td style="padding:4px 12px 4px 0;color:#666">${label}</td><td style="padding:4px 0">${escapeHtml(value ?? "—")}</td></tr>`,
        )
        .join("")}
    </table>
    <p style="font-family:sans-serif;white-space:pre-wrap">${escapeHtml(lead.message)}</p>`;

  await env.EMAIL.send({
    from: { email: env.LEAD_NOTIFY_FROM, name: "Skyvox Digital website" },
    to: env.LEAD_NOTIFY_TO,
    replyTo: { email: lead.email, name: lead.name },
    subject: `New enquiry: ${lead.name}${lead.service ? ` – ${lead.service}` : ""}`,
    text,
    html,
  });
}

export async function handleContact(request: Request, env: Env, ctx?: ExecutionContext): Promise<Response> {
  if (request.method !== "POST") {
    return json({ ok: false, error: "Method not allowed" }, 405);
  }

  // Only accept submissions from this site's own pages.
  const origin = request.headers.get("Origin");
  if (origin && origin !== new URL(request.url).origin) {
    return json({ ok: false, error: "Forbidden" }, 403);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json({ ok: false, error: "Please submit the form again." }, 400);
  }

  // Honeypot: real visitors never see or fill this field. Pretend success so bots move on.
  if (field(form, "website")) {
    return json({ ok: true });
  }

  const parsed = parseLead(form);
  if ("errors" in parsed) {
    return json({ ok: false, error: "Please check the highlighted fields.", fields: parsed.errors }, 400);
  }

  if (!env.TURNSTILE_SECRET_KEY) {
    console.error("TURNSTILE_SECRET_KEY is not set; rejecting contact form submission.");
    return json({ ok: false, error: "The form isn't available right now. Please email us instead." }, 503);
  }

  const token = field(form, "cf-turnstile-response");
  const human = token
    ? await verifyTurnstile(token, env.TURNSTILE_SECRET_KEY, request.headers.get("CF-Connecting-IP")).catch(() => false)
    : false;
  if (!human) {
    return json({ ok: false, error: "We couldn't verify you're human. Please try the check again." }, 400);
  }

  const { lead } = parsed;
  let id: number | null = null;
  try {
    const row = await env.DB.prepare(
      `INSERT INTO leads (name, email, company, service, budget, message, source)
       VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING id`,
    )
      .bind(lead.name, lead.email, lead.company, lead.service, lead.budget, lead.message, SOURCE)
      .first<{ id: number }>();
    id = row?.id ?? null;
  } catch (err) {
    console.error("Failed to save lead", err);
    return json({ ok: false, error: "Something went wrong saving your message. Please email us instead." }, 500);
  }

  // The lead is safely stored; a failed alert must not fail the request.
  const alerts = Promise.all([
    notifyAgency(env, lead, id).catch((err) => console.error("Lead notification email failed", err)),
    id === null
      ? undefined
      : sendLeadToSheet(env, { id, ...lead }).catch((err) => console.error(`Sheet alert failed for lead #${id}`, err)),
  ]);
  if (ctx) ctx.waitUntil(alerts);
  else await alerts;

  return json({ ok: true });
}
