import { SERVICES } from "./lead-options";

/** The enquiry form's questions. The browser checks each one as it is answered; the server checks them all again. */
export const LEAD_FIELDS = ["service", "company", "location", "phone"] as const;
export type LeadField = (typeof LEAD_FIELDS)[number];

const MAX_LENGTH = 160;

/** Someone can pick several services. They are checked and saved as one line. */
export const joinServices = (picked: string[]) => [...new Set(picked)].join(", ");

/** Returns what is wrong with a (trimmed) answer, or "" when it is fine. */
export function leadFieldError(field: LeadField, value: string): string {
  switch (field) {
    case "service":
      return value.split(", ").every((v) => (SERVICES as readonly string[]).includes(v)) ? "" : "Please pick at least one. \"Not sure yet\" is fine.";
    case "company":
      if (!value) return "Please add your business name.";
      return value.length > MAX_LENGTH ? "That name is too long." : "";
    case "location":
      if (!value) return "Please add your city or area.";
      return value.length > MAX_LENGTH ? "That location is too long." : "";
    case "phone":
      if (!value) return "Please add your WhatsApp number so we can reply.";
      // Spaces, dashes, brackets and a leading + are fine.
      return /^\+?\d{10,15}$/.test(value.replace(/[\s().-]/g, "")) ? "" : "Please check that number.";
  }
}
