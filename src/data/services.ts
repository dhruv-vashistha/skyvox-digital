/**
 * The original service content. Edits made in Admin > Website go on top of it, so
 * pages must read services from src/content/index.ts, not from here.
 *
 * `title` can't be edited in admin: the contact form and case studies refer to it.
 */
export type Service = {
  slug: string;
  number: string;
  icon: string;
  title: string;
  description: string;
  tags: string[];
  color: "blue" | "purple" | "pink" | "orange" | "gold" | "green";
  metaDescription: string;
  headline: string;
  intro: string;
  idealFor: string[];
  deliverables: { title: string; description: string }[];
  faqs: { question: string; answer: string }[];
};

export const services: Service[] = [
  {
    slug: "website-development",
    number: "01",
    icon: "✳",
    title: "Website Development",
    description: "Fast, responsive websites that turn visitors into customers.",
    tags: ["Business websites", "Landing pages", "Web experiences"],
    color: "blue",
    metaDescription:
      "Fast, responsive business websites and landing pages designed and built by SkyVoxDigital to turn visitors into customers.",
    headline: "Websites that work as hard as you do.",
    intro:
      "Your website is often the first conversation a customer has with your business. We design and build fast, accessible sites that explain what you do clearly and make it easy for people to take the next step.",
    idealFor: [
      "Businesses launching or replacing their main website",
      "Campaigns that need a focused landing page",
      "Brands that want an interactive web experience",
    ],
    deliverables: [
      { title: "Discovery & sitemap", description: "We map your audience, goals and the pages you really need." },
      { title: "Design", description: "A visual direction and page designs that fit your brand." },
      { title: "Build", description: "A fast, mobile-first site built on modern web technology." },
      { title: "Launch & handover", description: "Hosting, analytics and a walkthrough so you can keep it up to date." },
    ],
    faqs: [
      { question: "Can you work with our existing brand?", answer: "Yes. We can work within your current brand guidelines or help refresh them as part of the project." },
      { question: "Will the site work on phones?", answer: "Every site we build is designed mobile-first and tested on phones, tablets and desktops." },
    ],
  },
  {
    slug: "digital-marketing",
    number: "02",
    icon: "↗",
    title: "Digital Marketing",
    description: "Build your online presence and reach the people who matter.",
    tags: ["Social media", "Campaigns", "Content strategy"],
    color: "purple",
    metaDescription:
      "Social media, campaigns and content strategy from SkyVoxDigital to build your online presence and reach the right people.",
    headline: "Get in front of the people who matter.",
    intro:
      "Good marketing is consistent, useful and aimed at the right audience. We plan and run social, content and campaign work that builds your presence and brings in real enquiries.",
    idealFor: [
      "Businesses that post irregularly and want a clear plan",
      "Product or service launches that need a campaign",
      "Teams that need extra hands for content",
    ],
    deliverables: [
      { title: "Content strategy", description: "Themes, channels and a calendar built around your goals." },
      { title: "Social media", description: "Content creation and scheduling across the platforms your audience uses." },
      { title: "Campaigns", description: "Planned launches and offers with clear targets." },
      { title: "Reporting", description: "Regular, plain-English reports on what worked and what's next." },
    ],
    faqs: [
      { question: "Which platforms do you cover?", answer: "We focus on the channels where your audience actually spends time, and we'll recommend which ones to prioritise." },
      { question: "Do you run paid ads?", answer: "Yes. Paid ads are part of our Performance Marketing service, which you can take on its own or together with this one." },
    ],
  },
  {
    slug: "performance-marketing",
    number: "03",
    icon: "₹",
    title: "Performance Marketing",
    description: "Paid ads aimed at enquiries and sales, with clear tracking of your spend.",
    tags: ["Paid ads", "Lead generation", "Ad tracking"],
    color: "green",
    metaDescription:
      "Performance marketing from SkyVoxDigital: paid ads planned around enquiries and sales, with clear tracking of what you spend and what comes back.",
    headline: "Ads you can measure, not guess.",
    intro:
      "Performance marketing means paid ads judged by what they bring in, not by how many people saw them. We plan the ads, track the enquiries that come from them, and move your budget towards what works.",
    idealFor: [
      "Businesses that want enquiries sooner than organic growth allows",
      "Owners who have paid for ads and couldn't tell what they got",
      "Offers, launches and seasons with a clear goal",
    ],
    deliverables: [
      { title: "Plan and budget", description: "We agree the goal, the audience and a budget you're comfortable with." },
      { title: "Ads", description: "The words, pictures and videos, and the page people land on." },
      { title: "Tracking", description: "Enquiries are linked back to the ad that brought them." },
      { title: "Improvement", description: "We stop what isn't working, build on what is, and report it in plain words." },
    ],
    faqs: [
      { question: "Is the ad budget included?", answer: "No. Ad spend is separate, and you pay the ad platform directly, so you always see what was spent." },
      { question: "How is this different from digital marketing?", answer: "Digital marketing builds your presence over time with content and social media. Performance marketing uses paid ads to bring in enquiries, and measures each one. They work well together." },
      { question: "Can you promise a number of enquiries?", answer: "No one can honestly promise that. It depends on your area, your offer and your prices. We show you the numbers as they come in." },
    ],
  },
  {
    slug: "seo-growth",
    number: "04",
    icon: "⌕",
    title: "SEO & Growth",
    description: "Get discovered by the right audience and grow organically.",
    tags: ["SEO", "Search strategy", "Analytics"],
    color: "pink",
    metaDescription:
      "SEO, search strategy and analytics from SkyVoxDigital to help your business get discovered and grow organically.",
    headline: "Be found by the people already looking for you.",
    intro:
      "Search is where intent lives. We improve how your site is found, understood and chosen in search results, and we set up the measurement you need to see what's working.",
    idealFor: [
      "Sites that get little organic traffic",
      "Local businesses that want to show up nearby",
      "Teams that want clear numbers on marketing performance",
    ],
    deliverables: [
      { title: "SEO audit", description: "A technical and content review with a prioritised fix list." },
      { title: "Search strategy", description: "Keyword research and a content plan aimed at real demand." },
      { title: "On-page improvements", description: "Titles, structure, speed and content updates on your site." },
      { title: "Analytics setup", description: "Tracking and dashboards so you can see growth over time." },
    ],
    faqs: [
      { question: "How long does SEO take?", answer: "Technical fixes can help quickly, while content-led growth usually builds over several months." },
      { question: "Do you guarantee rankings?", answer: "No one can honestly guarantee rankings. We focus on the work that moves the numbers and report on it openly." },
    ],
  },
  {
    slug: "automation",
    number: "05",
    icon: "⌘",
    title: "Automation",
    description: "Customised voice agents and chatbots for your business, and less routine work for your team.",
    tags: ["Voice agents", "Chatbots", "Workflow automation", "Integrations"],
    color: "orange",
    metaDescription:
      "Customised voice agents, chatbots and workflow automation from SkyVoxDigital, built around how your business works.",
    headline: "Spend less time on the busywork.",
    intro:
      "Many teams lose hours to copying data, chasing follow-ups and repeating the same tasks. We build voice agents and chatbots customised to your business, connect your tools and automate routine work, so your people can focus on clients.",
    idealFor: [
      "Businesses that miss calls or messages when they are busy",
      "Teams juggling enquiries across email, forms and spreadsheets",
      "Anyone whose tools don't talk to each other",
    ],
    deliverables: [
      { title: "Voice agents", description: "Customised for your business, to answer calls and note what each caller needs." },
      { title: "Chatbots", description: "Customised for your business, to answer common questions and collect enquiries." },
      { title: "Workflow automation", description: "We map how work flows today, then automate follow-ups, notifications and data entry." },
      { title: "Integrations", description: "Connections between your website, CRM, email and other tools." },
    ],
    faqs: [
      { question: "Will the voice agent or chatbot suit my business?", answer: "Yes, each one is set up around your services and the questions your customers ask. We also agree with you when it should pass someone on to a person." },
      { question: "Do we need to change our tools?", answer: "Usually not. We start with the tools you already use and connect them." },
      { question: "Is our data safe?", answer: "We design automations with access kept to what each step needs, and we document what connects to what." },
    ],
  },
  {
    slug: "business-consulting",
    number: "06",
    icon: "◎",
    title: "Business Consulting",
    description: "Clear, practical advice on what to do next to grow your business.",
    tags: ["Business advice", "Growth planning", "Strategy"],
    color: "gold",
    metaDescription:
      "Business advice and consulting from SkyVoxDigital: an honest look at your business and a clear plan for what to do next.",
    headline: "Clear advice for your next step.",
    intro:
      "Running a business means making decisions every day, often with nobody to talk them through with. We look at how your business works today, listen to where you want to take it, and help you decide what to do first.",
    idealFor: [
      "Owners who want a second opinion before a big decision",
      "Businesses that have stopped growing and want to know why",
      "New businesses deciding where to begin",
    ],
    deliverables: [
      { title: "Business review", description: "We talk through your services, your customers, your prices and how enquiries reach you." },
      { title: "Priorities", description: "We agree what matters most now, and what can wait." },
      { title: "Action plan", description: "Clear next steps in plain words, in the order to do them." },
      { title: "Ongoing advice", description: "Someone to talk to as you put the plan to work and things change." },
    ],
    faqs: [
      { question: "Do I need to take another service too?", answer: "No. Business consulting is available on its own. If the plan includes a website or marketing, you decide who does that work." },
      { question: "Can you promise results?", answer: "No one can honestly promise that. We give you clear advice and our reasons for it, and the decisions stay yours." },
    ],
  },
];
