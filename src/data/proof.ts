/**
 * Sample cards shown in an orange PLACEHOLDER box until real entries are added in
 * Admin > Website. Never put real or invented people, clients or quotes here.
 */
const teamSample = {
  name: "Team member name",
  bio: "A short bio: background, what they lead at SkyVoxDigital and what they enjoy working on.",
  photo: "",
  linkedin: "",
};
export const sampleTeam = [
  { ...teamSample, role: "Founder / role" },
  { ...teamSample, role: "Role, e.g. Design lead" },
  { ...teamSample, role: "Role, e.g. Marketing lead" },
];

export const sampleCaseStudy = {
  client: "Client name",
  category: "",
  title: "Case study title",
  summary: "The client's challenge, what we did and what changed, in two or three sentences.",
  photo: "",
  result1: "+00%",
  result1Label: "Result metric",
  result2: "00",
  result2Label: "Result metric",
  onHome: false,
};

export const sampleTestimonials = Array.from({ length: 3 }, () => ({
  quote: "A real quote from a client about working with SkyVoxDigital goes here.",
  name: "Client name",
  role: "Role, Company",
}));
