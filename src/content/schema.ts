// Every page and subpage of the site, with the text and photos that can be edited in
// Admin > Website. The values here are the originals, shown until something is edited.
// To make more of a page editable, add a field here and use it in the page.

import { site } from "../config/site";
import { services, type Service } from "../data/services";
import { choice, lines, list, longText, photo, section, text, toggle, type Section } from "./fields";

const hide = toggle("Hide this section");
const wide = "A wide photo works best.";
const seo = (title: string, description: string) =>
  section(
    "Google and link previews",
    { title: text("Title", title), description: longText("Description", description, { max: 320 }) },
    { hint: "What people see in search results and when the page is shared." },
  );

const everywhere = {
  contact: section("Contact details", {
    email: text("Email", site.email, { format: "email" }),
    whatsapp: text("WhatsApp number", site.whatsapp.number, { format: "phone", hint: "Digits only, with country code." }),
    whatsappMessage: longText("WhatsApp first message", site.whatsapp.message, { max: 300 }),
    instagram: text("Instagram link", site.social.instagram, { format: "url", example: "https://www.instagram.com/…" }),
    linkedin: text("LinkedIn link", site.social.linkedin, { format: "url", example: "https://www.linkedin.com/company/…" }),
    x: text("X link", site.social.x, { format: "url", example: "https://x.com/…" }),
  }),
  cta: section(
    "Contact box",
    {
      kicker: text("Small heading", "HAVE A PROJECT IN MIND?"),
      text: longText("Text", "Have an idea, a business to grow or a challenge to solve? Tell us a little about it and we'll reply within one working day."),
      foot: text("Bottom line", "YOUR NEXT CHAPTER STARTS HERE."),
    },
    { hint: "The purple box with the enquiry form at the end of every page." },
  ),
  testimonials: section(
    "Client testimonials",
    {
      items: list("Testimonials", "testimonial", "quote", {
        quote: longText("What they said", "", { max: 600 }),
        name: text("Name"),
        role: text("Role and company", "", { example: "Owner, Company" }),
      }),
      hidden: hide,
    },
    { needs: "items", hint: "Appears on Home and About once you add one. Use only real quotes, with the client's permission." },
  ),
  footer: section("Footer", { tagline: text("Line under the logo", "Creative thinking. Digital possibilities.") }),
};

const home = {
  hero: section("Top of the page", {
    kicker: text("Small heading", "WEBSITES AND MARKETING FOR LOCAL BUSINESS"),
    start: text("Headline, first word", "More"),
    highlight: text("Headline, coloured word", "enquiries"),
    end: text("Headline, last line", "for local service businesses", { hint: "The full stop is added for you." }),
    text: longText("Text", "We build your page, fix your Google profile and make sure every enquiry gets a reply."),
    button: text("Button", "Get a free check"),
    whatsappButton: text("WhatsApp button", "WhatsApp us"),
    photo: photo("Photo", "Replaces the example phone. An upright photo works best."),
  }),
  package: section(
    "Package",
    {
      heading: text("Heading", "One package."),
      heading2: text("Heading, grey line", "Everything to get enquiries."),
      name: text("Package name", "Local Enquiry Starter"),
      text: longText("Text", "For cleaning, pest control, painting, appliance repair and other home-service businesses."),
      setupTime: text("Setup, how long", "Ready in 2 weeks"),
      setupPrice: text("Setup price", "₹20,000", { hint: "Paid once." }),
      setup: lines("Setup includes", [
        "One-page website for your business",
        "Google Business Profile clean-up",
        "WhatsApp button and enquiry form",
        "A sheet that logs every enquiry",
      ]),
      monthlyPrice: text("Monthly price", "₹10,000", { hint: "Shown with \"a month\"." }),
      monthly: lines("Every month includes", [
        "Local SEO work, so nearby customers find you",
        "4 short videos",
        "Review requests to your customers",
        "A one-page report of your enquiries",
      ]),
      note: longText("Small print", "Ad spend, your domain and any paid software are separate, and you pay for them directly."),
      hidePrices: toggle("Hide the prices", "Shows \"Ask us for a price\" instead."),
      hidden: hide,
    },
    { hint: "The main offer, right below the top of the page." },
  ),
  work: section(
    "Results",
    {
      heading: text("Heading", "Real clients."),
      heading2: text("Heading, grey line", "Real numbers."),
      text: longText("Text", "What we did for local businesses, and what changed."),
      hidden: hide,
    },
    { hint: 'Appears once a case study is marked "Show on the home page" (Our work page).' },
  ),
  process: section("How it works", {
    heading: text("Heading", "How it works."),
    heading2: text("Heading, grey line", "Four simple steps."),
    text: longText("Text", "Start with a free check. You decide after you have seen it."),
    steps: list("Steps", "step", "title", { title: text("Name"), description: longText("Text", "", { max: 300 }) }, [
      { title: "Free check", description: "We send a short recording of the first thing we would fix online." },
      { title: "Plan", description: "We agree what to build, the price and the dates in writing." },
      { title: "Build", description: "Your page, Google profile and enquiry sheet are set up in 2 weeks." },
      { title: "Monthly report", description: "One page showing the enquiries that came in, good or bad." },
    ]),
    hidden: hide,
  }),
  services: section(
    "Services",
    {
      heading: text("Heading", "Need something else?"),
      heading2: text("Heading, grey line", "We do that too."),
      text: longText("Text", "Each service is also available on its own."),
    },
    { hint: "Edit the four service cards on each service's own page." },
  ),
  industries: section("Who we help", {
    heading: text("Heading", "Made for businesses"),
    heading2: text("Heading, grey line", "that go to the customer."),
    text: longText("Text", "Each trade gets asked different things, so each page is built differently."),
    items: list("Businesses", "business type", "title", { title: text("Name"), description: longText("Text", "", { max: 300 }) }, [
      { title: "Home cleaning", description: "Show your services, starting prices and before-and-after photos, with booking on WhatsApp." },
      { title: "Pest control", description: "Ask for the pest, the area and the size of the home, so you can quote in your first reply." },
      { title: "Painting", description: "Show finished rooms and take site-visit requests with photos of the walls." },
      { title: "AC and appliance repair", description: "Put the brands you repair and a tap-to-call button first, for people who need help today." },
      { title: "Plumbing and electrical", description: "List the areas you cover and the hours you answer, so urgent calls reach you." },
      { title: "Something else local?", description: "If customers search for you nearby, the free check will be useful to you too." },
    ]),
    hidden: hide,
  }),
  promises: section("What we promise", {
    heading: text("Heading", "What we promise,"),
    heading2: text("Heading, grey line", "and what we don't."),
    yesTitle: text("First list, title", "We will"),
    yes: lines("First list", [
      "Put the work, the price and the dates in writing before we start",
      "Log every enquiry where you can see it",
      "Report the real numbers every month, good or bad",
      "Tell you before anything costs extra",
    ]),
    noTitle: text("Second list, title", "We won't"),
    no: lines("Second list", [
      "Promise a number of enquiries",
      "Guarantee a position on Google",
      "Buy or fake reviews",
      "Show you made-up results",
    ]),
    hidden: hide,
  }),
  about: section("Who we are", {
    heading: text("Heading", "A new agency,"),
    highlight: text("Heading, coloured words", "run by two partners"),
    text: longText("Text", "We are new, and we would rather show you than promise you. You talk directly to the people doing the work."),
    text2: longText("Text, second paragraph", "We never promise a number of leads. We promise the work, and a clear report of the enquiries it brings."),
    photo: photo("Photo", "Replaces the artwork beside the text. A photo of both partners works best."),
    hidden: hide,
  }),
  testimonials: section(
    "Testimonials heading",
    {
      heading: text("Heading", "Kind words."),
      heading2: text("Heading, grey line", "From real clients."),
      text: longText("Text", "Feedback from the people we've worked with."),
    },
    { hint: "Shown once you add a real quote in On every page." },
  ),
  faqs: section("Questions", {
    items: list("Questions", "question", "question", { question: text("Question"), answer: longText("Answer", "", { max: 1000 }) }, [
      { question: "How long does it take?", answer: "Setup takes 2 weeks from the day we agree the plan and have your photos, services and prices." },
      { question: "How many enquiries will I get?", answer: "Nobody can honestly promise a number. It depends on your area, your prices and your reviews. We show you every enquiry that comes in, so you can judge for yourself." },
      { question: "What do I pay for separately?", answer: "Ad spend if you want ads, your domain name, and any paid software. You pay for these directly, and we tell you before anything costs money." },
      { question: "How soon will I show up on Google?", answer: "Fixes to your Google profile and page can help quickly. Local SEO usually builds over several months, which is why it is part of the monthly work." },
      { question: "Can I take only one service?", answer: "Yes. Websites, marketing, SEO and automation are each available on their own. Tell us what you need in the form." },
      { question: "What do you need from me?", answer: "Your services and prices, photos of your own work, the areas you cover, and access to your Google Business Profile if you have one." },
      { question: "What is the free check?", answer: "We look at how customers find and contact you online, then send a short recording of the first thing we would fix. It's free, and there is no obligation." },
    ]),
    hidden: hide,
  }),
  contact: section("Contact box on this page", {
    heading: text("Heading", "Get your"),
    accent: text("Heading, coloured line", "free check."),
    text: longText("Text", "Tell us your business name, city and WhatsApp number. We'll send a short recording of the first thing we would fix. We reply within one working day."),
  }),
  seo: seo(site.title, site.description),
};

const servicesIndex = {
  hero: section("Top of the page", {
    title: text("Headline", "Digital solutions."),
    accent: text("Headline, coloured line", "Real-world impact."),
    text: longText("Text", "From the first idea to the final launch, we bring the right mix of creativity and technology to help your business move forward."),
    photo: photo("Photo", wide),
  }),
  seo: seo(
    "Services | SkyVoxDigital",
    "Website development, digital marketing, SEO and automation from SkyVoxDigital, a creative digital agency.",
  ),
};

const servicePage = (s: Service) => ({
  hero: section("Top of the page", {
    headline: text("Headline", s.headline),
    intro: longText("Text", s.intro),
    photo: photo("Photo", wide),
  }),
  card: section(
    "Service card",
    { description: longText("Text", s.description, { max: 200 }), tags: lines("Tags", s.tags) },
    { hint: "The card on Home and on the Services page." },
  ),
  included: section("What's included", {
    idealFor: lines("A good fit for", s.idealFor),
    deliverables: list("What you do", "item", "title", { title: text("Name"), description: longText("Text", "", { max: 300 }) }, s.deliverables),
  }),
  pricing: section(
    "Price and timeline",
    {
      text: longText("Text", "", { example: "From ₹… Usually takes … weeks." }),
      hidden: hide,
    },
    { needs: "text" },
  ),
  faqs: section("Questions", {
    items: list("Questions", "question", "question", { question: text("Question"), answer: longText("Answer", "", { max: 1000 }) }, s.faqs),
    hidden: hide,
  }),
  seo: section(
    "Google and link previews",
    { description: longText("Description", s.metaDescription, { max: 320 }) },
    { hint: "What people see in search results and when the page is shared." },
  ),
});

const work = {
  hero: section("Top of the page", {
    title: text("Headline", "Made to make"),
    accent: text("Headline, coloured line", "an impression."),
    text: longText("Text", "What each business needed, what we did and what changed."),
    photo: photo("Photo", wide),
  }),
  cases: section(
    "Case studies",
    {
      items: list("Case studies", "case study", "title", {
        title: text("Title"),
        client: text("Client"),
        service: choice("Service", services.map((s) => s.title)),
        category: text("Category", "", { max: 40, example: "Restaurant, Real estate…", hint: "Visitors can filter by category once there are two or more." }),
        summary: longText("What was the challenge, what did you do, what changed?", "", { max: 800 }),
        photo: photo("Photo"),
        result1: text("Result 1 number", "", { max: 20, example: "+40%" }),
        result1Label: text("Result 1 label", "", { example: "more enquiries" }),
        result2: text("Result 2 number", "", { max: 20 }),
        result2Label: text("Result 2 label"),
        onHome: toggle("Show on the home page", "The first three are shown."),
      }),
    },
    { needs: "items", hint: "Our work joins the menu once you add one, and each also appears on its service's page. Use only real projects, with the client's permission." },
  ),
  seo: seo(
    "Our work & case studies | SkyVoxDigital",
    "Case studies from SkyVoxDigital: websites, marketing, SEO and automation projects and the results they delivered.",
  ),
};

const about = {
  hero: section("Top of the page", {
    title: text("Headline", "We believe digital"),
    accent: text("Headline, coloured line", "should do more."),
    text: longText("Text", "SkyVoxDigital is a creative digital agency built around one simple idea: helping businesses make better moves online. We bring design, development, marketing and automation together to create digital experiences with purpose."),
    photo: photo("Photo", wide),
  }),
  story: section(
    "Your story",
    {
      text: longText("Story", "", { example: "When and why you started, where you're based, who you work with.", hint: "Leave an empty line between paragraphs." }),
      photo: photo("Photo"),
      hidden: hide,
    },
    { needs: "text" },
  ),
  values: section("How you work", {
    heading: text("Heading", "How we work."),
    items: list("Values", "value", "title", { title: text("Name"), description: longText("Text", "", { max: 300 }) }, [
      { title: "Clear over clever", description: "We explain what we're doing and why, in plain language, at every step." },
      { title: "Built to perform", description: "Good-looking work should also be fast, findable and easy to use." },
      { title: "Measured, then improved", description: "We track what matters and keep refining after launch." },
    ]),
    hidden: hide,
  }),
  team: section(
    "Team",
    {
      heading: text("Heading", "The people"),
      heading2: text("Heading, grey line", "behind the work."),
      text: longText("Text", "A small team of designers, developers and marketers."),
      members: list("Team members", "team member", "name", {
        name: text("Name"),
        role: text("Role"),
        bio: longText("Short bio", "", { max: 500 }),
        photo: photo("Photo", "Cropped to a circle."),
        linkedin: text("LinkedIn link", "", { format: "url", example: "https://www.linkedin.com/in/…" }),
      }),
      hidden: hide,
    },
    { needs: "members" },
  ),
  seo: seo(
    "About | SkyVoxDigital",
    "Meet SkyVoxDigital, a creative digital agency bringing design, development, marketing and automation together for growing businesses.",
  ),
};

/** Pages with fixed sections. Service pages all share the shape of servicePage(). */
export const PAGE_SECTIONS = { everywhere, home, services: servicesIndex, work, about };
export const SERVICE_SECTIONS: Record<string, ReturnType<typeof servicePage>> = Object.fromEntries(
  services.map((s) => [s.slug, servicePage(s)]),
);

type Page = { id: string; title: string; path: string | null; parent?: string; sections: Record<string, Section<any>> };

/** The page list in admin, in the order shown. */
export const PAGES: Page[] = [
  { id: "home", title: "Home", path: "/", sections: home },
  { id: "services", title: "Services", path: "/services/", sections: servicesIndex },
  ...services.map((s) => ({
    id: s.slug,
    title: s.title,
    path: `/services/${s.slug}/`,
    parent: "services",
    sections: SERVICE_SECTIONS[s.slug],
  })),
  { id: "work", title: "Our work", path: "/work/", sections: work },
  { id: "about", title: "About", path: "/about/", sections: about },
  { id: "everywhere", title: "On every page", path: null, sections: everywhere },
];

/** Section ids are "page.section", e.g. "home.hero". They are the keys in the database. */
export function findSection(id: string): Section | undefined {
  const [pageId, sectionId] = id.split(".");
  const page = PAGES.find((p) => p.id === pageId);
  return page && Object.hasOwn(page.sections, sectionId) ? page.sections[sectionId] : undefined;
}

export const PHOTO_CATEGORIES = ["Work", "Team", "Services", "Brand", "Other"];
