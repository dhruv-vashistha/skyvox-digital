// The site's content at build time: the originals in schema.ts plus what was published in
// Admin > Website. Pages import text, photos and services from here. See docs/site-content.md.

import { services as originalServices } from "../data/services";
import { site } from "../config/site";
import { resolve, type Section, type ValuesOf } from "./fields";
import { PAGE_SECTIONS, SERVICE_SECTIONS } from "./schema";

export type PhotoInfo = { ext: string; width: number; height: number; alt: string };
type Published = { version: number; sections: Record<string, unknown>; photos: Record<string, PhotoInfo> };

const source = process.env.SITE_CONTENT_URL || site.url;

async function get(path: string): Promise<Response> {
  let problem: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt) await new Promise((r) => setTimeout(r, attempt * 2000));
    try {
      const response = await fetch(new URL(path, source), { signal: AbortSignal.timeout(20_000) });
      if (response.ok || response.status === 404) return response;
      problem = `HTTP ${response.status}`;
    } catch (error) {
      problem = error;
    }
  }
  throw new Error(`Could not load ${path} from ${source}: ${problem}`);
}

async function load(): Promise<Published> {
  const nothing: Published = { version: 0, sections: {}, photos: {} };
  if (process.env.SKIP_SITE_CONTENT === "1") return nothing;
  try {
    const response = await get("/api/site-content");
    if (response.ok) return await response.json();
    console.warn("[content] The live site has no content API yet. Using the original content.");
  } catch (error) {
    // On Cloudflare a failed build leaves the current site up, which is better than
    // replacing the owner's published text with the originals.
    if (process.env.WORKERS_CI) throw error;
    console.warn(`[content] ${error}. Using the original content.`);
  }
  return nothing;
}

const published = await load();

export const contentVersion = published.version;
export const photos = published.photos;

type Contents<P extends Record<string, Section<any>>> = { [K in keyof P]: ValuesOf<P[K]["fields"]> };

function resolvePage<P extends Record<string, Section<any>>>(id: string, sections: P): Contents<P> {
  return Object.fromEntries(
    Object.entries(sections).map(([key, section]) => [key, resolve(section, published.sections[`${id}.${key}`])]),
  ) as Contents<P>;
}

export const everywhere = resolvePage("everywhere", PAGE_SECTIONS.everywhere);
export const home = resolvePage("home", PAGE_SECTIONS.home);
export const servicesIndex = resolvePage("services", PAGE_SECTIONS.services);
export const work = resolvePage("work", PAGE_SECTIONS.work);
export const about = resolvePage("about", PAGE_SECTIONS.about);

export const services = originalServices.map((s) => ({ ...s, page: resolvePage(s.slug, SERVICE_SECTIONS[s.slug]) }));

/** Downloads one size of a photo so it can be served as a static file. */
export async function photoFile(name: string): Promise<ArrayBuffer> {
  const response = await get(`/api/site-photos/${name}`);
  if (!response.ok) throw new Error(`Photo ${name} is missing. Choose another one in Admin > Website, then publish.`);
  return response.arrayBuffer();
}

/**
 * The people on Home and About. Each page prefers its own list (Home > Who we are, About > Team) and
 * falls back to the other one. With both empty, two empty partner cards show. The owner asked for
 * these; other empty sections stay off the site.
 */
const partner = { name: "Partner", role: "Co-founder, SkyVoxDigital", bio: "", photo: "", linkedin: "" };
const founders = home.about.founders.map((f) => ({ ...partner, ...f }));
const members = about.team.members;
const firstFilled = (...lists: (typeof members)[]) => lists.find((l) => l.length) ?? [partner, partner];
export const team = firstFilled(members, founders);
export const homeTeam = founders.length ? founders : firstFilled(members).slice(0, 2);

/** The Our work page is linked and listed only once it has a real case study. */
export const hasCases = work.cases.items.length > 0;

export const whatsappLink = everywhere.contact.whatsapp
  && `https://wa.me/${everywhere.contact.whatsapp}?text=${encodeURIComponent(everywhere.contact.whatsappMessage)}`;

export const paragraphs = (text: string) => text.split(/\n\s*\n/).filter((p) => p.trim());
