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
    { needs: "items", hint: "Shown on Home and About. Add only real quotes, with the client's permission." },
  ),
  footer: section("Footer", { tagline: text("Line under the logo", "Creative thinking. Digital possibilities.") }),
};

const home = {
  hero: section("Top of the page", {
    kicker: text("Small heading", "CREATIVE DIGITAL STUDIO"),
    start: text("Headline, first words", "Ideas into"),
    highlight: text("Headline, coloured word", "digital"),
    end: text("Headline, last line", "impact", { hint: "The full stop is added for you." }),
    text: longText("Text", "We help businesses stand out, connect with their audience and grow through thoughtful design, technology and digital strategy."),
    button: text("Button", "Let's build something"),
    note: text("Line below the button", "CREATIVITY MEETS TECHNOLOGY"),
    photo: photo("Photo", "Replaces the colourful artwork. An upright photo works best."),
  }),
  strip: section("Slogan strip", {
    left: text("Left, grey part", "GOOD IDEAS DESERVE"),
    leftBold: text("Left, purple part", "GREAT EXECUTION."),
    right: text("Right, grey part", "LET'S MAKE YOUR NEXT MOVE"),
    rightBold: text("Right, purple part", "MATTER."),
    hidden: hide,
  }),
  services: section(
    "Services",
    {
      heading: text("Heading", "Digital solutions."),
      heading2: text("Heading, grey line", "Real-world impact."),
      text: longText("Text", "From the first idea to the final launch, we bring the right mix of creativity and technology to help your business move forward."),
    },
    { hint: "Edit the four service cards on each service's own page." },
  ),
  work: section(
    "Work",
    {
      kicker: text("Small heading", "SELECTED CONCEPTS / 02"),
      heading: text("Heading", "Made to make"),
      heading2: text("Heading, grey line", "an impression."),
      text: longText("Text", "Every brand has a story. Here are a few creative directions that show how we approach digital experiences."),
      concept1: text("Concept 1 name", "Editorial commerce"),
      concept1Note: text("Concept 1 details", "Website concept · Lifestyle"),
      concept1Photo: photo("Concept 1 photo"),
      concept2: text("Concept 2 name", "Fresh brand identity"),
      concept2Note: text("Concept 2 details", "Brand concept · Food"),
      concept2Photo: photo("Concept 2 photo"),
      concept3: text("Concept 3 name", "Growth dashboard"),
      concept3Note: text("Concept 3 details", "Digital concept · Analytics"),
      concept3Photo: photo("Concept 3 photo"),
      hidden: hide,
    },
    { hint: 'Case studies marked "Show on the home page" (Our work page) replace these three concepts.' },
  ),
  about: section("About", {
    kicker: text("Small heading", "A LITTLE ABOUT US / 03"),
    heading: text("Heading, line 1", "We believe"),
    heading2: text("Heading, line 2", "digital should"),
    highlight: text("Heading, coloured line", "do more."),
    text: longText("First paragraph", "SkyVoxDigital is a creative digital agency built around one simple idea: helping businesses make better moves online."),
    text2: longText("Second paragraph", "We bring design, development, marketing and automation together to create digital experiences with purpose."),
    photo: photo("Photo", "Replaces the “Create what's next” artwork."),
    hidden: hide,
  }),
  process: section("How we work", {
    heading: text("Heading", "Simple process."),
    heading2: text("Heading, grey line", "Thoughtful results."),
    text: longText("Text", "Great work doesn't happen by accident. We keep the process clear, collaborative and focused on your goals."),
    steps: list("Steps", "step", "title", { title: text("Name"), description: longText("Text", "", { max: 300 }) }, [
      { title: "Discover", description: "We understand your business, goals and audience." },
      { title: "Strategise", description: "We shape a clear plan built around your objectives." },
      { title: "Create", description: "We design, develop and bring your ideas to life." },
      { title: "Grow", description: "We launch, measure and keep improving." },
    ]),
    hidden: hide,
  }),
  testimonials: section(
    "Testimonials heading",
    {
      heading: text("Heading", "What clients"),
      heading2: text("Heading, grey line", "say about us."),
      text: longText("Text", "Real feedback from the people we've worked with."),
    },
    { hint: "The quotes themselves are under “On every page”." },
  ),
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
    text: longText("Text", "A closer look at the challenges we've helped businesses solve, what we did and what changed."),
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
    { needs: "items", hint: "Each one also appears on its service's page. Add only real projects, with the client's permission." },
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
    "About & team | SkyVoxDigital",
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
