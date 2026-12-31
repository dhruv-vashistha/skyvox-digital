// Every page and subpage of the site, with the text and photos that can be edited in
// Admin > Website. The values here are the originals, shown until something is edited.
// To make more of a page editable, add a field here and use it in the page.
// A page's `order` lists the blocks admin can move, by section key, in their original order.

import { site } from "../config/site";
import { services, type Service } from "../data/services";
import { choice, lines, list, longText, order, photo, section, text, toggle, type Section } from "./fields";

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
      kicker: text("Small heading", "Have something in mind?"),
      text: longText("Text", "Have an idea, a business to grow or a challenge to solve? Answer four quick questions and we'll message you on WhatsApp."),
      foot: text("Bottom line", "Free, with no obligation"),
    },
    { hint: "The dark box with the enquiry form at the end of every page." },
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
    headline: text("Headline", "Marketing for businesses known for quality."),
    text: longText("Text", "Websites, videos and Google presence for studios, clinics, property firms and high-end home services."),
    button: text("Button", "Book a free consultation"),
    whatsappButton: text("WhatsApp button", "WhatsApp us"),
    photo: photo("Photo", "Replaces the street picture. A wide photo works best."),
  }),
  package: section(
    "Package",
    {
      name: text("Package name", "The Signature Package"),
      text: longText("Text", "For design studios, clinics, salons, property firms and high-end home services."),
      setupTitle: text("Setup heading", "Setup, ready in 4 weeks"),
      setupPrice: text("Setup price", "₹20,000", { hint: "Paid once." }),
      setup: lines("Setup includes", [
        "One-page website for your business",
        "Google Business Profile clean-up",
        "WhatsApp button and enquiry form",
        "A sheet that logs every enquiry",
      ]),
      monthlyTitle: text("Monthly heading", "Every month after that"),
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
    { hint: "The main offer." },
  ),
  work: section(
    "Results",
    {
      heading: text("Heading", "Real clients."),
      heading2: text("Heading, second line", "Real numbers."),
      text: longText("Text", "What we did for our clients, and what changed."),
      hidden: hide,
    },
    { hint: 'Appears once a case study is marked "Show on the home page" (Our work page).' },
  ),
  process: section("How it works", {
    heading: text("Heading", "How it works."),
    heading2: text("Heading, second line", "Four simple steps."),
    text: longText("Text", "Start with a free consultation. You decide after we have talked."),
    steps: list("Steps", "step", "title", { title: text("Name"), description: longText("Text", "", { max: 300 }) }, [
      { title: "Free consultation", description: "We talk about your business and the first thing we would fix online." },
      { title: "Plan", description: "We agree what to build, the price and the dates in writing." },
      { title: "Build", description: "Your page, Google profile and enquiry sheet are set up in 4 weeks." },
      { title: "Monthly report", description: "One page showing the enquiries that came in, good or bad." },
    ]),
    hidden: hide,
  }),
  services: section(
    "Services",
    {
      heading: text("Heading", "Need something else?"),
      heading2: text("Heading, second line", "We do that too."),
      text: longText("Text", "Each service is also available on its own."),
    },
    { hint: "Edit the service cards on each service's own page." },
  ),
  industries: section("Who we help", {
    heading: text("Heading", "Made for businesses"),
    heading2: text("Heading, second line", "that people choose for quality."),
    text: longText("Text", "Each business is chosen for different reasons, so each page is built differently."),
    items: list("Businesses", "business type", "title", {
      title: text("Name"),
      description: longText("Text", "", { max: 300 }),
      picture: choice("Picture", ["None", "Interior studio", "Property", "Doctors", "Dental and skin", "Salon and spa", "Home services", "Home cleaning", "Architecture and construction", "Architect", "Kitchen", "Furniture", "Gardens"]),
      details: longText("What you'd make for them", "", { hint: "One per line. Shown when someone opens the card. Leave empty for a card that doesn't open.", max: 600 }),
    }, [
      { title: "Interiors and design", description: "For interior designers, decorators and furnishing studios. Show finished spaces and take project enquiries.", picture: "Interior studio", details: "A portfolio page for each finished project\nBefore-and-after videos for Instagram\nAn enquiry form that asks for the budget, the location and the size of the space\nA Google profile that shows your best work" },
      { title: "Real estate", description: "For agents, brokers and developers. A page and short videos for each property, with site visits booked on WhatsApp.", picture: "Property", details: "A page for each property, with photos, the floor plan and the location\nShort walk-through videos\nSite visits booked on WhatsApp\nA sheet that logs every buyer enquiry" },
      { title: "Doctors and clinics", description: "For doctors of every speciality, from family physicians to dentists. Introduce the doctors and take appointment requests.", picture: "Doctors", details: "A page for each treatment or speciality, in plain words\nPages that introduce your doctors, with clinic timings\nAppointment requests by form or WhatsApp\nShort videos that answer common questions" },
      { title: "Beauty and wellness", description: "For salons, spas, make-up artists and wellness centres. Show the space and the work, with booking on WhatsApp.", picture: "Salon and spa", details: "A service menu with prices\nPhotos and videos of the space and the work\nBooking on WhatsApp\nReview requests after each visit" },
      { title: "Home services", description: "For cleaning and home care companies. Show your process and your team, with booking on WhatsApp.", picture: "Home services", details: "A page for each service, with how you work and who comes\nBefore-and-after photos and videos\nBooking on WhatsApp, with the address area and the date\nReview requests after each job" },
      { title: "Architecture and construction", description: "For architects, builders and contractors. Show each project, from the first drawing to handover.", picture: "Architecture and construction", details: "A page for each project, from drawing to handover\nSite progress videos\nAn enquiry form that asks for the plot, the plan and the budget\nA Google profile that shows finished projects" },
    ]),
    hidden: hide,
  }),
  promises: section("What we promise", {
    heading: text("Heading", "What we promise,"),
    heading2: text("Heading, second line", "and what we don't."),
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
    text2: longText("Text, second paragraph", "That is why everyone starts with a free consultation: you see how we work before you pay for anything."),
    founders: list("Founders", "founder", "name", {
      name: text("Name"),
      role: text("Role", "Co-founder"),
      photo: photo("Photo", "An upright photo works best."),
    }),
    photo: photo("One photo instead", "Shown only when no founders are added above. To show two people, add two founders."),
    hidden: hide,
  }),
  testimonials: section(
    "Testimonials heading",
    {
      heading: text("Heading", "Kind words."),
      heading2: text("Heading, second line", "From real clients."),
      text: longText("Text", "Feedback from the people we've worked with."),
    },
    { hint: "Shown once you add a real quote in On every page." },
  ),
  faqs: section("Questions", {
    items: list("Questions", "question", "question", { question: text("Question"), answer: longText("Answer", "", { max: 1000 }) }, [
      { question: "How long does it take?", answer: "Setup takes 4 weeks from the day we agree the plan and have your photos, services and prices." },
      { question: "How many enquiries will I get?", answer: "Nobody can honestly promise a number. It depends on your area, your prices and your reviews. We show you every enquiry that comes in, so you can judge for yourself." },
      { question: "What do I pay for separately?", answer: "Ad spend if you want ads, your domain name, and any paid software. You pay for these directly, and we tell you before anything costs money." },
      { question: "How soon will I show up on Google?", answer: "Fixes to your Google profile and page can help quickly. Local SEO usually builds over several months, which is why it is part of the monthly work." },
      { question: "Can I take only one service?", answer: "Yes. Websites, digital marketing, performance marketing, SEO, automation and business consulting are each available on their own. Tell us what you need in the form." },
      { question: "What do you need from me?", answer: "Your services and prices, photos of your own work, the areas you cover, and access to your Google Business Profile if you have one." },
      { question: "What is the free consultation?", answer: "We look at how customers find and contact you online, then talk you through the first thing we would fix. It's free, and there is no obligation." },
    ]),
    hidden: hide,
  }),
  contact: section("Contact box on this page", {
    heading: text("Heading", "Get your"),
    accent: text("Heading, coloured line", "free consultation."),
    text: longText("Text", "Tell us what you need, your business name, location and WhatsApp number. We'll message you to set it up."),
  }),
  order: order(["package", "industries", "work", "process", "promises", "about", "testimonials", "services", "faqs", "contact"]),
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
    "Website development, digital and performance marketing, SEO, voice agents, chatbots and business consulting from SkyVoxDigital, a creative digital agency.",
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
  order: order(["included", "pricing", "cases", "faqs", "others"], {
    cases: { title: "Case studies", hint: "Appears once a case study on the Our work page uses this service." },
    others: { title: "Other services", hint: "Links to the other service pages." },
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
      heading2: text("Heading, second line", "behind the work."),
      text: longText("Text", "You talk directly to the people doing the work."),
      members: list("Team members", "team member", "name", {
        name: text("Name"),
        role: text("Role"),
        bio: longText("Short bio", "", { max: 500 }),
        photo: photo("Photo", "An upright photo works best."),
        linkedin: text("LinkedIn link", "", { format: "url", example: "https://www.linkedin.com/in/…" }),
      }),
      hidden: hide,
    },
    { needs: "members", hint: "Until you add people here, this shows the founders from Home, Who we are." },
  ),
  order: order(["story", "values", "team", "testimonials"], {
    testimonials: { title: "Client testimonials", hint: "Appears once you add a quote. Edit the quotes under “On every page”." },
  }),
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
