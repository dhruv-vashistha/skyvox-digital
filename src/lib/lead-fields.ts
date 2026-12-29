import { BUDGETS, SERVICES } from "./lead-options";

/** The enquiry form's questions. The browser checks each one as it is answered; the server checks them all again. */
export const LEAD_FIELDS = ["service", "name", "email", "phone", "company", "budget", "message"] as const;
export type LeadField = (typeof LEAD_FIELDS)[number];

const LIMITS = { name: 120, email: 254, company: 160, message: 5000 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Returns what is wrong with a (trimmed) answer, or "" when it is fine. */
export function leadFieldError(field: LeadField, value: string): string {
  switch (field) {
    case "name":
      if (!value) return "Please tell us your name.";
      return value.length > LIMITS.name ? "That name is too long." : "";
    case "email":
      if (!value) return "Please add your email so we can reply.";
      return value.length > LIMITS.email || !EMAIL_RE.test(value) ? "That email doesn't look right." : "";
    case "phone":
      // Spaces, dashes, brackets and a leading + are fine.
      return value && !/^\+?\d{8,15}$/.test(value.replace(/[\s().-]/g, "")) ? "Please check that number." : "";
    case "company":
      return value.length > LIMITS.company ? "That company name is too long." : "";
    case "service":
      return value && !(SERVICES as readonly string[]).includes(value) ? "Please pick a service from the list." : "";
    case "budget":
      return value && !(BUDGETS as readonly string[]).includes(value) ? "Please pick a budget from the list." : "";
    case "message":
      if (value.length < 10) return "Please tell us a little more (at least 10 characters).";
      return value.length > LIMITS.message ? "Please keep your message under 5,000 characters." : "";
  }
}
