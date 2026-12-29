// The kinds of field an editable section can have, and the rules for stored values.
// Used by the Worker (saving), the admin editor (forms) and the site build (reading).

type Base = { label: string; hint?: string };
export type TextField = Base & {
  kind: "text";
  default: string;
  max: number;
  long?: boolean;
  /** Greyed-out sample shown while the box is empty. */
  example?: string;
  format?: "email" | "url" | "phone";
};
export type LinesField = Base & { kind: "lines"; default: string[] };
export type PhotoField = Base & { kind: "photo" };
export type ToggleField = Base & { kind: "toggle" };
export type ChoiceField = Base & { kind: "choice"; options: string[] };
/** The order of a page's movable blocks, top to bottom. `blocks` is the original order. */
export type OrderField = Base & {
  kind: "order";
  blocks: string[];
  /** Name and hint for blocks that are edited on another page, so have no section here. */
  elsewhere: Record<string, { title: string; hint: string }>;
};
export type ItemField = TextField | PhotoField | ToggleField | ChoiceField;
export type ListField<F extends Record<string, ItemField> = Record<string, ItemField>> = Base & {
  kind: "list";
  /** Singular name for one entry, e.g. "team member". */
  item: string;
  fields: F;
  /** The field every entry must have filled in. */
  required: keyof F & string;
  default: ValuesOf<F>[];
};
export type Field = ItemField | LinesField | OrderField | ListField<any>;

export type ValueOf<F> = F extends { kind: "lines" | "order" }
  ? string[]
  : F extends { kind: "toggle" }
    ? boolean
    : F extends { kind: "list"; fields: infer S }
      ? ValuesOf<S>[]
      : string;
export type ValuesOf<S> = { [K in keyof S]: ValueOf<S[K]> };

export type Section<F extends Record<string, Field> = Record<string, Field>> = {
  title: string;
  hint?: string;
  /** While this field is empty the section stays off the site. */
  needs?: keyof F & string;
  fields: F;
};

const MAX_ITEMS = 30;
export const PHOTO_ID = /^[0-9a-f]{16}$/;

type TextOptions = Partial<Pick<TextField, "hint" | "example" | "format" | "max">>;
export const text = (label: string, value = "", options: TextOptions = {}): TextField =>
  ({ kind: "text", label, default: value, max: 200, ...options });
export const longText = (label: string, value = "", options: TextOptions = {}): TextField =>
  ({ kind: "text", label, default: value, max: 3000, long: true, ...options });
export const lines = (label: string, value: string[], hint = "One per line."): LinesField =>
  ({ kind: "lines", label, default: value, hint });
export const photo = (label: string, hint?: string): PhotoField => ({ kind: "photo", label, hint });
export const toggle = (label: string, hint?: string): ToggleField => ({ kind: "toggle", label, hint });
export const choice = (label: string, options: string[]): ChoiceField => ({ kind: "choice", label, options });
export const list = <const F extends Record<string, ItemField>>(
  label: string,
  item: string,
  required: keyof F & string,
  fields: F,
  value: ValuesOf<F>[] = [],
): ListField<F> => ({ kind: "list", label, item, required, fields, default: value });
export const section = <const F extends Record<string, Field>>(
  title: string,
  fields: F,
  options: { hint?: string; needs?: keyof F & string } = {},
): Section<F> => ({ title, fields, ...options });

/** Goes in a page's sections as `order`. Admin shows it as arrows on the sections, not as a form. */
export const order = (blocks: string[], elsewhere: OrderField["elsewhere"] = {}) =>
  section("Order of the sections", { blocks: { kind: "order", label: "Order", blocks, elsewhere } as OrderField });

/** The stored order, without blocks that no longer exist and with new ones in their original place. */
function arrange(original: string[], stored: unknown): string[] {
  const result = [...new Set(Array.isArray(stored) ? stored : [])].filter((key) => original.includes(key));
  original.forEach((key, i) => {
    if (result.includes(key)) return;
    const before = original.slice(0, i).findLast((k) => result.includes(k));
    result.splice(before ? result.indexOf(before) + 1 : 0, 0, key);
  });
  return result;
}

type Stored = Record<string, unknown>;
const isObject = (value: unknown): value is Stored => Boolean(value) && typeof value === "object" && !Array.isArray(value);

function resolveField(field: Field, value: unknown): unknown {
  switch (field.kind) {
    case "text":
      return typeof value === "string" && value ? value : field.default;
    case "choice":
      return field.options.includes(value as string) ? value : field.options[0];
    case "photo":
      return typeof value === "string" ? value : "";
    case "toggle":
      return value === true;
    case "lines":
      return Array.isArray(value) && value.length ? value : field.default;
    case "order":
      return arrange(field.blocks, value);
    case "list":
      return Array.isArray(value) && value.length
        ? value.filter(isObject).map((item) => resolveFields(field.fields, item))
        : field.default;
  }
}

function resolveFields(fields: Record<string, Field>, stored: Stored): Stored {
  return Object.fromEntries(Object.entries(fields).map(([key, field]) => [key, resolveField(field, stored[key])]));
}

/** Stored values on top of the original ones. Anything missing or empty keeps the original. */
export function resolve<F extends Record<string, Field>>(section: Section<F>, stored: unknown): ValuesOf<F> {
  return resolveFields(section.fields, isObject(stored) ? stored : {}) as ValuesOf<F>;
}

/** Shown to the person in admin. */
export class ContentError extends Error {}

const FORMATS = {
  email: { test: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "needs a full email address" },
  url: { test: /^https:\/\/[^\s"<>]+$/, message: "needs a full link starting with https://" },
  phone: { test: /^\d{8,15}$/, message: "needs digits only, with the country code" },
};

function cleanField(field: Field, value: unknown): unknown {
  switch (field.kind) {
    case "text": {
      const cleaned = typeof value === "string" ? value.replace(/\r\n/g, "\n").trim() : "";
      if (cleaned.length > field.max) throw new ContentError(`"${field.label}" is too long (up to ${field.max} characters).`);
      if (cleaned && field.format && !FORMATS[field.format].test.test(cleaned)) {
        throw new ContentError(`"${field.label}" ${FORMATS[field.format].message}.`);
      }
      return cleaned;
    }
    case "choice":
      return field.options.includes(value as string) ? value : field.options[0];
    case "photo":
      return typeof value === "string" && PHOTO_ID.test(value) ? value : "";
    case "toggle":
      return value === true;
    case "lines":
      return (Array.isArray(value) ? value : [])
        .filter((line) => typeof line === "string")
        .map((line) => line.trim().slice(0, 300))
        .filter(Boolean)
        .slice(0, MAX_ITEMS);
    case "order":
      return arrange(field.blocks, value);
    case "list": {
      const items = (Array.isArray(value) ? value : []).filter(isObject);
      if (items.length > MAX_ITEMS) throw new ContentError(`"${field.label}" can hold up to ${MAX_ITEMS} entries.`);
      return items.map((item, i) => {
        const cleaned = Object.fromEntries(Object.entries(field.fields as Record<string, Field>).map(([k, f]) => [k, cleanField(f, item[k])]));
        if (!cleaned[field.required]) {
          throw new ContentError(`Fill in "${field.fields[field.required].label}" for ${field.item} ${i + 1}, or remove that entry.`);
        }
        return cleaned;
      });
    }
  }
}

/** Checks what admin sent and keeps only what differs from the original. Throws ContentError. */
export function clean(section: Section, input: unknown): Stored {
  const values = isObject(input) ? input : {};
  const kept: Stored = {};
  for (const [key, field] of Object.entries(section.fields)) {
    const value = cleanField(field, values[key]);
    const original = resolveField(field, undefined);
    const empty = value === "" || (Array.isArray(value) && !value.length);
    if (!empty && JSON.stringify(value) !== JSON.stringify(original)) kept[key] = value;
  }
  return kept;
}
