/**
 * Team, case studies and testimonials.
 *
 * EVERYTHING IN THIS FILE IS PLACEHOLDER CONTENT. Each entry has
 * `placeholder: true`, which shows a "Placeholder" label on the site.
 * Replace the text with real details and set `placeholder: false`
 * (or delete the flag). Never publish invented clients or quotes as real.
 */
export type TeamMember = {
  name: string;
  role: string;
  bio: string;
  initials: string;
  photo?: string; // path under /public, e.g. "/team/jane.jpg"
  linkedin?: string;
  placeholder?: boolean;
};

export type CaseStudy = {
  slug: string;
  client: string;
  service: string; // matches a service title
  title: string;
  summary: string;
  results: { value: string; label: string }[];
  placeholder?: boolean;
};

export type Testimonial = {
  quote: string;
  name: string;
  role: string;
  placeholder?: boolean;
};

export const team: TeamMember[] = [
  {
    name: "Team member name",
    role: "Founder / role",
    bio: "A short bio: background, what they lead at SkyVoxDigital and what they enjoy working on.",
    initials: "SV",
    placeholder: true,
  },
  {
    name: "Team member name",
    role: "Role, e.g. Design lead",
    bio: "A short bio: background, what they lead at SkyVoxDigital and what they enjoy working on.",
    initials: "SV",
    placeholder: true,
  },
  {
    name: "Team member name",
    role: "Role, e.g. Marketing lead",
    bio: "A short bio: background, what they lead at SkyVoxDigital and what they enjoy working on.",
    initials: "SV",
    placeholder: true,
  },
];

export const caseStudies: CaseStudy[] = [
  {
    slug: "case-study-1",
    client: "Client name",
    service: "Website Development",
    title: "Case study title",
    summary: "The client's challenge, what we did and what changed, in two or three sentences.",
    results: [
      { value: "+00%", label: "Result metric" },
      { value: "00", label: "Result metric" },
    ],
    placeholder: true,
  },
  {
    slug: "case-study-2",
    client: "Client name",
    service: "Digital Marketing",
    title: "Case study title",
    summary: "The client's challenge, what we did and what changed, in two or three sentences.",
    results: [
      { value: "+00%", label: "Result metric" },
      { value: "00", label: "Result metric" },
    ],
    placeholder: true,
  },
  {
    slug: "case-study-3",
    client: "Client name",
    service: "SEO & Growth",
    title: "Case study title",
    summary: "The client's challenge, what we did and what changed, in two or three sentences.",
    results: [
      { value: "+00%", label: "Result metric" },
      { value: "00", label: "Result metric" },
    ],
    placeholder: true,
  },
];

export const testimonials: Testimonial[] = [
  {
    quote: "A real quote from a client about working with SkyVoxDigital goes here.",
    name: "Client name",
    role: "Role, Company",
    placeholder: true,
  },
  {
    quote: "A real quote from a client about working with SkyVoxDigital goes here.",
    name: "Client name",
    role: "Role, Company",
    placeholder: true,
  },
  {
    quote: "A real quote from a client about working with SkyVoxDigital goes here.",
    name: "Client name",
    role: "Role, Company",
    placeholder: true,
  },
];
