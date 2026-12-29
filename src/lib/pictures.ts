// Photo-quality pictures of the kinds of business we work for, made with an image model.
// They show no real client. Files are in public/pictures, at two widths each.
export type Picture = { file: string; alt: string };
export const pictures: Record<string, Picture> = {
  "Interior studio": { file: "interior", alt: "A living room with a cream sofa and warm evening light" },
  "Property": { file: "villa", alt: "A modern villa lit up at dusk beside a pool" },
  "Dental and skin": { file: "clinic", alt: "A bright dental treatment room with a beige chair" },
  "Salon and spa": { file: "salon", alt: "A salon with styling chairs and lit round mirrors" },
  "Home cleaning": { file: "cleaning", alt: "Folded white cloths and a spray bottle on a gleaming marble counter" },
  "Architect": { file: "architect", alt: "A modern stone house with timber screens" },
};
