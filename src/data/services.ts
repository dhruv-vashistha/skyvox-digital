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
  color: "blue" | "purple" | "pink" | "orange" | "gold";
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
      { title: "Campaigns", description: "Planned launches and paid campaigns with clear targets." },
      { title: "Reporting", description: "Regular, plain-English reports on what worked and what's next." },
    ],
    faqs: [
      { question: "Which platforms do you cover?", answer: "We focus on the channels where your audience actually spends time, and we'll recommend which ones to prioritise." },
      { question: "Do you run paid ads?", answer: "Campaign work can include paid social and search ads, planned around a budget you're comfortable with." },
    ],
  },
  {
    slug: "seo-growth",
    number: "03",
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
    number: "04",
    icon: "⌘",
    title: "Automation",
    description: "Make everyday business processes smarter and more efficient.",
    tags: ["Workflow automation", "AI solutions", "Integrations"],
    color: "orange",
    metaDescription:
      "Workflow automation, AI solutions and integrations from SkyVoxDigital to make everyday business processes smarter.",
    headline: "Spend less time on the busywork.",
    intro:
      "Many teams lose hours to copying data, chasing follow-ups and repeating the same tasks. We connect your tools and automate routine work so your people can focus on clients.",
    idealFor: [
      "Teams juggling enquiries across email, forms and spreadsheets",
      "Businesses that want to try AI in a practical way",
      "Anyone whose tools don't talk to each other",
    ],
    deliverables: [
      { title: "Process review", description: "We map how work flows today and spot what can be automated." },
      { title: "Workflow automation", description: "Automated follow-ups, notifications and data entry." },
      { title: "AI solutions", description: "Practical AI helpers for drafting, sorting and answering." },
      { title: "Integrations", description: "Connections between your website, CRM, email and other tools." },
    ],
    faqs: [
      { question: "Do we need to change our tools?", answer: "Usually not. We start with the tools you already use and connect them." },
      { question: "Is our data safe?", answer: "We design automations with access kept to what each step needs, and we document what connects to what." },
    ],
  },
  {
    slug: "business-consulting",
    number: "05",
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
