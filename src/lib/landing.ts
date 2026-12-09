import { z } from "zod";

export type LandingConfig = {
  template: "classic" | "split";
  primaryColor: string;
  accentColor: string;
  fontFamily: "inter" | "poppins" | "playfair";
  heroTitle: string | null;
  heroSubtitle: string | null;
  highlights: string[];
  promoVideoUrl: string | null;
};

export const defaultLandingConfig: LandingConfig = {
  template: "classic",
  primaryColor: "#4F46E5",
  accentColor: "#7C3AED",
  fontFamily: "inter",
  heroTitle: null,
  heroSubtitle: null,
  highlights: [],
  promoVideoUrl: null,
};

export function parseLandingConfig(raw: unknown): LandingConfig {
  const schema = z.object({
    template: z.enum(["classic", "split"]).default("classic"),
    primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).default("#4F46E5"),
    accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).default("#7C3AED"),
    fontFamily: z.enum(["inter", "poppins", "playfair"]).default("inter"),
    heroTitle: z.string().max(120).nullable().default(null),
    heroSubtitle: z.string().max(240).nullable().default(null),
    highlights: z.array(z.string().max(120)).max(8).default([]),
    promoVideoUrl: z.string().max(300).nullable().default(null),
  });
  const parsed = schema.safeParse(raw ?? {});
  return parsed.success ? parsed.data : defaultLandingConfig;
}

export const SECTION_TYPES = [
  "ABOUT",
  "SCHEDULE",
  "SPEAKERS",
  "SPONSORS",
  "VENUE",
  "FAQS",
  "CONTACT",
  "GALLERY",
  "CUSTOM",
] as const;

export type SectionType = (typeof SECTION_TYPES)[number];

export const SECTION_META: Record<SectionType, { label: string; description: string }> = {
  ABOUT: { label: "About the Event", description: "Introduce the event with a short paragraph" },
  SCHEDULE: { label: "Event Schedule", description: "A timeline of sessions with times" },
  SPEAKERS: { label: "Speakers and Guests", description: "People on stage with photos and roles" },
  SPONSORS: { label: "Sponsors", description: "Partner logos grouped by tier" },
  VENUE: { label: "Venue Details", description: "Where the event happens and how to reach it" },
  FAQS: { label: "FAQs", description: "Common questions and answers" },
  CONTACT: { label: "Contact Information", description: "How participants can reach the organizers" },
  GALLERY: { label: "Gallery", description: "A set of images from past editions or promos" },
  CUSTOM: { label: "Custom Section", description: "Free-form text and an optional image" },
};

const emptyString = z.literal("").transform(() => "");

export const sectionContentSchemas: Record<SectionType, z.ZodType> = {
  ABOUT: z.object({ text: z.string().trim().min(1, "Add a paragraph").max(3000) }),
  SCHEDULE: z.object({
    items: z
      .array(
        z.object({
          time: z.string().trim().min(1, "Time is required").max(20),
          title: z.string().trim().min(1, "Title is required").max(120),
          description: z.string().trim().max(300).optional().default(""),
        })
      )
      .max(40)
      .default([]),
  }),
  SPEAKERS: z.object({
    items: z
      .array(
        z.object({
          name: z.string().trim().min(1, "Name is required").max(80),
          role: z.string().trim().max(120).optional().default(""),
          imageUrl: z.union([emptyString, z.string().url("Enter a valid image URL")]).optional().default(""),
        })
      )
      .max(30)
      .default([]),
  }),
  SPONSORS: z.object({
    items: z
      .array(
        z.object({
          name: z.string().trim().min(1, "Name is required").max(80),
          tier: z.enum(["Platinum", "Gold", "Silver", "Partner"]).default("Partner"),
          logoUrl: z.union([emptyString, z.string().url("Enter a valid logo URL")]).optional().default(""),
        })
      )
      .max(40)
      .default([]),
  }),
  VENUE: z.object({
    name: z.string().trim().min(1, "Venue name is required").max(120),
    address: z.string().trim().max(300).optional().default(""),
    mapUrl: z.union([emptyString, z.string().url("Enter a valid map link")]).optional().default(""),
    description: z.string().trim().max(500).optional().default(""),
  }),
  FAQS: z.object({
    items: z
      .array(
        z.object({
          question: z.string().trim().min(1, "Question is required").max(200),
          answer: z.string().trim().min(1, "Answer is required").max(1000),
        })
      )
      .max(30)
      .default([]),
  }),
  CONTACT: z.object({
    personName: z.string().trim().max(80).optional().default(""),
    email: z.union([emptyString, z.email("Enter a valid email")]).optional().default(""),
    phone: z.string().trim().max(20).optional().default(""),
    website: z.union([emptyString, z.string().url("Enter a valid website URL")]).optional().default(""),
  }),
  GALLERY: z.object({
    images: z
      .array(
        z.object({
          url: z.string().url("Enter a valid image URL"),
          caption: z.string().trim().max(120).optional().default(""),
        })
      )
      .max(12)
      .default([]),
  }),
  CUSTOM: z.object({
    text: z.string().trim().min(1, "Add some text").max(3000),
    imageUrl: z.union([emptyString, z.string().url("Enter a valid image URL")]).optional().default(""),
  }),
};

export function defaultSectionContent(type: SectionType) {
  switch (type) {
    case "ABOUT":
      return { text: "" };
    case "SCHEDULE":
      return { items: [] };
    case "SPEAKERS":
      return { items: [] };
    case "SPONSORS":
      return { items: [] };
    case "VENUE":
      return { name: "", address: "", mapUrl: "", description: "" };
    case "FAQS":
      return { items: [] };
    case "CONTACT":
      return { personName: "", email: "", phone: "", website: "" };
    case "GALLERY":
      return { images: [] };
    case "CUSTOM":
      return { text: "", imageUrl: "" };
  }
}

export function defaultSectionTitle(type: SectionType) {
  return SECTION_META[type].label;
}

export const FONT_OPTIONS = [
  { value: "inter", label: "Inter (clean sans)" },
  { value: "poppins", label: "Poppins (friendly display)" },
  { value: "playfair", label: "Playfair Display (elegant serif)" },
] as const;

export const TEMPLATE_OPTIONS = [
  { value: "classic", label: "Classic", description: "Centered hero with a large banner" },
  { value: "split", label: "Modern Split", description: "Side-by-side hero with a compact card" },
] as const;
