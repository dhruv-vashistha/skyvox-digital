/**
 * Site-wide settings. Change these in one place.
 *
 * When the site moves to its own domain (e.g. https://skyvoxdigital.com),
 * update `url` here AND `site` in astro.config.mjs so canonical links,
 * social previews and the sitemap point at the right address.
 */
export const site = {
  name: "SkyVoxDigital",
  url: "https://skyvox-digital.dvas7337.workers.dev",
  title: "Marketing for clinics, real estate and interiors | SkyVoxDigital",
  description:
    "Websites, videos and Google presence for doctors and clinics, real estate, interiors, beauty and wellness, home services and architecture.",
  email: "hello@skyvoxdigital.com",
  // WhatsApp chat button on every page. Digits only, with country code. Leave number empty to hide it.
  whatsapp: {
    number: "919220928475",
    message: "Hi SkyVoxDigital, I found you through your website and would like to know more.",
  },
  // Default social preview image (1200x630), served from /public.
  ogImage: "/og-image.png",
  locale: "en_GB",
  // Email, WhatsApp and social links are the originals: Admin > Website > On every page overrides them.
  social: {
    instagram: "",
    linkedin: "",
    x: "",
  },
};

/**
 * Analytics hooks. Every provider is off until you fill in its value.
 * Nothing is loaded and no cookies are set while these are empty.
 *
 * - cloudflareToken: Cloudflare Web Analytics site token (cookie-free).
 *   Cloudflare dashboard > Analytics & Logs > Web Analytics > Add a site.
 * - ga4Id: Google Analytics 4 measurement id, e.g. "G-XXXXXXX".
 * - plausibleDomain: domain registered in Plausible, e.g. "skyvoxdigital.com".
 *
 * Any link or button with a data-track="event-name" attribute sends that event
 * to whichever providers are on (see src/components/Analytics.astro).
 */
export const analytics = {
  cloudflareToken: "",
  ga4Id: "",
  plausibleDomain: "",
};
