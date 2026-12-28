// Website text and photos.
// - Admin API (called by handleAdmin after the login and same-origin checks): edit drafts, publish.
// - Public API: what the site build reads. Visitors never call it; they get static files.
// See docs/site-content.md.

import { clean, ContentError, PHOTO_ID, resolve } from "../content/fields";
import { findSection, PAGES, PHOTO_CATEGORIES } from "../content/schema";
import { json } from "./http";
import { randomHex } from "./password";

export interface SiteEnv {
  DB?: D1Database;
  /** Photo files. Text about them is in the site_photos table. */
  PHOTOS?: KVNamespace;
  /** Secret: Workers Builds deploy hook for main. Publishing rebuilds the site through it. */
  DEPLOY_HOOK_URL?: string;
}

const MAX_SECTION_BYTES = 200_000;
const MAX_PHOTO_BYTES = 1_500_000;
/** Workers KV holds 1 GB on the free plan. */
const MAX_TOTAL_BYTES = 900_000_000;
const TYPES: Record<string, string> = { webp: "image/webp", jpg: "image/jpeg" };

type ContentRow = { section_id: string; draft: string; published: string | null };
type PhotoRow = { id: string; ext: string; width: number; height: number; bytes: number; alt: string; category: string };
const PHOTO_COLUMNS = "id, ext, width, height, bytes, alt, category, created_at";

/** What admin sees for one section: the current values, and whether they were edited or await publishing. */
function sectionState(id: string, row?: ContentRow) {
  const draft = row?.draft ?? "{}";
  return {
    values: resolve(findSection(id)!, JSON.parse(draft)),
    edited: draft !== "{}",
    unpublished: draft !== (row?.published ?? "{}"),
  };
}

/** Returns null when the path isn't one of ours. */
export async function handleAdminSite(request: Request, env: SiteEnv, path: string): Promise<Response | null> {
  const db = env.DB!;
  const method = request.method;
  if (path === "/api/admin/site" && method === "GET") return overview(db);
  if (path === "/api/admin/site/publish" && method === "POST") return publish(db, env.DEPLOY_HOOK_URL);
  if (path === "/api/admin/photos" && method === "GET") return listPhotos(db);
  if (path === "/api/admin/photos" && method === "POST") return addPhoto(request, db, env.PHOTOS);

  const section = path.match(/^\/api\/admin\/site\/([a-z-]+\.[a-z]+)$/i);
  if (section && method === "PUT") return saveSection(request, db, section[1]);

  const photo = path.match(/^\/api\/admin\/photos\/([0-9a-f]{16})$/);
  if (photo && method === "PATCH") return updatePhoto(request, db, photo[1]);
  if (photo && method === "DELETE") return deletePhoto(db, env.PHOTOS, photo[1]);
  return null;
}

async function overview(db: D1Database): Promise<Response> {
  const [content, status] = await db.batch([
    db.prepare("SELECT section_id, draft, published FROM site_content"),
    db.prepare("SELECT version, published_at FROM site_publish WHERE id = 1"),
  ]);
  const rows = new Map((content.results as ContentRow[]).map((row) => [row.section_id, row]));
  const sections = Object.fromEntries(
    PAGES.flatMap((page) => Object.keys(page.sections).map((key) => `${page.id}.${key}`)).map((id) => [id, sectionState(id, rows.get(id))]),
  );
  return json({ sections, status: status.results[0] });
}

async function saveSection(request: Request, db: D1Database, id: string): Promise<Response> {
  const section = findSection(id);
  if (!section) return json({ error: "That section doesn't exist." }, 404);
  const body = (await request.json().catch(() => null)) as { values?: unknown } | null;
  if (!body) return json({ error: "Invalid JSON" }, 400);

  let draft: string;
  try {
    draft = JSON.stringify(clean(section, body.values));
  } catch (error) {
    if (error instanceof ContentError) return json({ error: `${section.title}: ${error.message}` }, 400);
    throw error;
  }
  if (draft.length > MAX_SECTION_BYTES) return json({ error: `${section.title}: that's too much text for one section.` }, 400);

  const row = await db
    .prepare(
      `INSERT INTO site_content (section_id, draft) VALUES (?, ?)
       ON CONFLICT (section_id) DO UPDATE SET draft = excluded.draft, updated_at = unixepoch()
       RETURNING section_id, draft, published`,
    )
    .bind(id, draft)
    .first<ContentRow>();
  return json({ section: sectionState(id, row!) });
}

/** Marks the drafts as published, then rebuilds the site. Safe to repeat if the rebuild didn't start. */
async function publish(db: D1Database, hook: string | undefined): Promise<Response> {
  if (!hook) return json({ error: "Publishing isn't set up yet: the DEPLOY_HOOK_URL secret is missing." }, 503);
  const results = await db.batch([
    db.prepare("UPDATE site_content SET published = draft WHERE published IS NOT draft"),
    db.prepare("UPDATE site_publish SET version = version + 1, published_at = unixepoch() WHERE id = 1 RETURNING version, published_at"),
  ]);
  const response = await fetch(hook, { method: "POST" }).catch(() => null);
  if (!response?.ok) {
    console.error("Deploy hook failed", response?.status);
    return json({ error: "Your changes are saved, but the website update didn't start. Press Publish again in a minute." }, 502);
  }
  return json({ status: results[1].results[0] });
}

async function listPhotos(db: D1Database): Promise<Response> {
  const { results } = await db.prepare(`SELECT ${PHOTO_COLUMNS} FROM site_photos ORDER BY created_at DESC, id`).all();
  return json({ photos: results });
}

/** Photo types are checked by their first bytes, not by what the browser says. */
function extension(bytes: Uint8Array): string | null {
  const ascii = String.fromCharCode(...bytes.subarray(0, 12));
  if (ascii.startsWith("RIFF") && ascii.endsWith("WEBP")) return "webp";
  return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff ? "jpg" : null;
}

const size = (value: unknown) => {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 && n <= 4000 ? n : null;
};
const category = (value: unknown) => (PHOTO_CATEGORIES.includes(value as string) ? (value as string) : "Other");
const altText = (value: unknown) => (typeof value === "string" ? value.trim().slice(0, 200) : "");

/** The browser has already shrunk the photo and made the small copy (see PHOTO_SCRIPT). */
async function addPhoto(request: Request, db: D1Database, files: KVNamespace | undefined): Promise<Response> {
  if (!files) return json({ error: "Photo storage is not connected yet." }, 503);
  if (Number(request.headers.get("Content-Length") ?? 0) > MAX_PHOTO_BYTES * 2) return json({ error: "That photo is too big." }, 413);
  const form = await request.formData().catch(() => null);
  const large = form?.get("large");
  const small = form?.get("small");
  const width = size(form?.get("width"));
  const height = size(form?.get("height"));
  if (!form || !(large instanceof File) || !(small instanceof File) || !width || !height) {
    return json({ error: "The photo didn't arrive complete. Please try again." }, 400);
  }
  if (large.size > MAX_PHOTO_BYTES || small.size > MAX_PHOTO_BYTES) return json({ error: "That photo is too big." }, 413);
  const [largeBytes, smallBytes] = await Promise.all([large.arrayBuffer(), small.arrayBuffer()]);
  const ext = extension(new Uint8Array(largeBytes));
  if (!ext || extension(new Uint8Array(smallBytes)) !== ext) return json({ error: "Only photos can be added." }, 400);

  const bytes = largeBytes.byteLength + smallBytes.byteLength;
  const used = await db.prepare("SELECT COALESCE(SUM(bytes), 0) AS total FROM site_photos").first<number>("total");
  if (used! + bytes > MAX_TOTAL_BYTES) return json({ error: "Photo storage is full. Delete some photos you no longer use." }, 409);

  const id = randomHex(8);
  await Promise.all([files.put(`${id}.${ext}`, largeBytes), files.put(`${id}-small.${ext}`, smallBytes)]);
  const photo = await db
    .prepare(`INSERT INTO site_photos (id, ext, width, height, bytes, alt, category) VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING ${PHOTO_COLUMNS}`)
    .bind(id, ext, width, height, bytes, altText(form.get("alt")), category(form.get("category")))
    .first();
  return json({ photo }, 201);
}

async function updatePhoto(request: Request, db: D1Database, id: string): Promise<Response> {
  const body = (await request.json().catch(() => null)) as { alt?: unknown; category?: unknown } | null;
  if (!body) return json({ error: "Invalid JSON" }, 400);
  const photo = await db
    .prepare(`UPDATE site_photos SET alt = ?, category = ? WHERE id = ? RETURNING ${PHOTO_COLUMNS}`)
    .bind(altText(body.alt), category(body.category), id)
    .first();
  return photo ? json({ photo }) : json({ error: "Photo not found" }, 404);
}

async function deletePhoto(db: D1Database, files: KVNamespace | undefined, id: string): Promise<Response> {
  if (!files) return json({ error: "Photo storage is not connected yet." }, 503);
  const { results } = await db
    .prepare("SELECT section_id FROM site_content WHERE instr(draft, ?1) OR instr(COALESCE(published, ''), ?1)")
    .bind(id)
    .all<{ section_id: string }>();
  if (results.length) {
    const places = results.map(({ section_id }) => {
      const page = PAGES.find((p) => p.id === section_id.split(".")[0]);
      return `${page?.title ?? section_id} (${findSection(section_id)?.title ?? "old section"})`;
    });
    return json({ error: `This photo is used on: ${places.join(", ")}. Take it off there and publish first.` }, 409);
  }
  const photo = await db.prepare("DELETE FROM site_photos WHERE id = ? RETURNING ext").bind(id).first<{ ext: string }>();
  if (!photo) return json({ error: "Photo not found" }, 404);
  await Promise.all([files.delete(`${id}.${photo.ext}`), files.delete(`${id}-small.${photo.ext}`)]);
  return json({ ok: true });
}

/** Public, read-only. Returns null when the path isn't one of ours. */
export async function handleSiteApi(request: Request, env: SiteEnv, path: string): Promise<Response | null> {
  if (request.method !== "GET") return null;
  if (path === "/api/site-content") return publishedContent(env.DB!);
  const file = path.match(/^\/api\/site-photos\/([0-9a-f]{16}(?:-small)?\.(webp|jpg))$/);
  if (!file) return null;
  const photo = await env.PHOTOS?.get(file[1], "stream");
  if (!photo) return json({ error: "Not found" }, 404);
  return new Response(photo, {
    headers: {
      "Content-Type": TYPES[file[2]],
      // A file never changes: a new photo gets a new name.
      "Cache-Control": "private, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex",
    },
  });
}

async function publishedContent(db: D1Database): Promise<Response> {
  const [content, photos, status] = await db.batch([
    db.prepare("SELECT section_id, published FROM site_content WHERE published IS NOT NULL AND published <> '{}'"),
    db.prepare("SELECT id, ext, width, height, alt FROM site_photos"),
    db.prepare("SELECT version FROM site_publish WHERE id = 1"),
  ]);
  const rows = content.results as { section_id: string; published: string }[];
  // Only photos in use, so ones that were just uploaded stay private.
  const inUse = (id: string) => PHOTO_ID.test(id) && rows.some((row) => row.published.includes(id));
  return json({
    version: (status.results[0] as { version: number }).version,
    sections: Object.fromEntries(rows.map((row) => [row.section_id, JSON.parse(row.published)])),
    photos: Object.fromEntries(
      (photos.results as PhotoRow[]).filter((p) => inUse(p.id)).map(({ id, ...photo }) => [id, photo]),
    ),
  });
}
