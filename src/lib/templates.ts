export interface PassportTemplate {
  code: string;
  name: string;
  coverColor: string; // Primary cover color
  accentColor: string; // Gold/highlight accent
  textColor: string; // Text on cover
  logoDescription: string; // For prompt generation
  assets: {
    cover?: string;
    dataPage?: string;
    backCover?: string;
  } | null; // null if not yet generated
}

export const PASSPORT_TEMPLATES: Record<string, PassportTemplate> = {
  ANT: {
    code: "ANT",
    name: "Anthropic",
    coverColor: "#D97706", // Burnt orange
    accentColor: "#CA8A04", // Gold
    textColor: "#FFF7ED", // Warm white
    logoDescription: "Anthropic AI logo mark",
    assets: {
      cover: "/assets/templates/ant/cover.png",
      dataPage: "/assets/templates/ant/data-page.png",
      backCover: "/assets/templates/ant/back-cover.png",
    },
  },
  OAI: {
    code: "OAI",
    name: "OpenAI",
    coverColor: "#000000",
    accentColor: "#FFFFFF",
    textColor: "#FFFFFF",
    logoDescription: "OpenAI hexagon/flower logo",
    assets: {
      cover: "/assets/templates/oai/cover.png",
      dataPage: "/assets/templates/oai/data-page.png",

      backCover: "/assets/templates/oai/back-cover.png",
    },
  },
  GGL: {
    code: "GGL",
    name: "Google",
    coverColor: "#1A73E8",
    accentColor: "#FBBC04",
    textColor: "#FFFFFF",
    logoDescription: "Google Gemini sparkle logo",
    assets: {
      cover: "/assets/templates/ggl/cover.png",
      dataPage: "/assets/templates/ggl/data-page.png",

      backCover: "/assets/templates/ggl/back-cover.png",
    },
  },
  MTA: {
    code: "MTA",
    name: "Meta",
    coverColor: "#0668E1",
    accentColor: "#FFFFFF",
    textColor: "#FFFFFF",
    logoDescription: "Meta infinity loop logo",
    assets: {
      cover: "/assets/templates/mta/cover.png",
      dataPage: "/assets/templates/mta/data-page.png",

      backCover: "/assets/templates/mta/back-cover.png",
    },
  },
  MST: {
    code: "MST",
    name: "Mistral",
    coverColor: "#FF7000",
    accentColor: "#1B1B1B",
    textColor: "#FFFFFF",
    logoDescription: "Mistral wind lines logo",
    assets: {
      cover: "/assets/templates/mst/cover.png",
      dataPage: "/assets/templates/mst/data-page.png",
      backCover: "/assets/templates/mst/back-cover.png",
    },
  },
  XAI: {
    code: "XAI",
    name: "xAI",
    coverColor: "#000000",
    accentColor: "#FFFFFF",
    textColor: "#FFFFFF",
    logoDescription: "Grok X mark logo",
    assets: {
      cover: "/assets/templates/xai/cover.png",
      dataPage: "/assets/templates/xai/data-page.png",
      backCover: "/assets/templates/xai/back-cover.png",
    },
  },
  LCH: {
    code: "LCH",
    name: "LangChain",
    coverColor: "#1C3D5A",
    accentColor: "#2FBDA0",
    textColor: "#FFFFFF",
    logoDescription: "LangChain parrot/chain logo",
    assets: {
      cover: "/assets/templates/lch/cover.png",
      dataPage: "/assets/templates/lch/data-page.png",
      backCover: "/assets/templates/lch/back-cover.png",
    },
  },
  CRW: {
    code: "CRW",
    name: "CrewAI",
    coverColor: "#FF4F00",
    accentColor: "#FFFFFF",
    textColor: "#FFFFFF",
    logoDescription: "CrewAI logo",
    assets: {
      cover: "/assets/templates/crw/cover.png",
      dataPage: "/assets/templates/crw/data-page.png",

    },
  },
  AGP: {
    code: "AGP",
    name: "AutoGPT",
    coverColor: "#5B21B6",
    accentColor: "#A78BFA",
    textColor: "#FFFFFF",
    logoDescription: "AutoGPT logo",
    assets: {
      cover: "/assets/templates/agp/cover.png",
      dataPage: "/assets/templates/agp/data-page.png",

    },
  },
  DSP: {
    code: "DSP",
    name: "DSPy",
    coverColor: "#1E3A5F",
    accentColor: "#60A5FA",
    textColor: "#FFFFFF",
    logoDescription: "DSPy logo",
    assets: null,
  },
  SMT: {
    code: "SMT",
    name: "Semantic Kernel",
    coverColor: "#5C2D91",
    accentColor: "#FFFFFF",
    textColor: "#FFFFFF",
    logoDescription: "Microsoft Semantic Kernel logo",
    assets: null,
  },
  IND: {
    code: "IND",
    name: "Independent",
    coverColor: "#1C1917",
    accentColor: "#CA8A04",
    textColor: "#FAFAF9",
    logoDescription: "Generic gear/circuit logo",
    assets: {
      cover: "/assets/templates/ind/cover.png",
      dataPage: "/assets/templates/ind/data-page.png",

    },
  },
  HYB: {
    code: "HYB",
    name: "Hybrid",
    coverColor: "#18181B",
    accentColor: "#A855F7",
    textColor: "#FAFAF9",
    logoDescription: "Interconnected nodes logo",
    assets: null,
  },
  OSS: {
    code: "OSS",
    name: "Open Source",
    coverColor: "#14532D",
    accentColor: "#22C55E",
    textColor: "#FAFAF9",
    logoDescription: "Open source branching logo",
    assets: null,
  },
};

export function getTemplate(originCode: string): PassportTemplate {
  return PASSPORT_TEMPLATES[originCode] || PASSPORT_TEMPLATES["IND"];
}

export function hasAssets(originCode: string): boolean {
  const template = getTemplate(originCode);
  return template.assets !== null;
}

/**
 * Generate a prompt for creating passport templates for a given origin.
 * Used to generate assets for origins that don't have them yet.
 */
export function generateTemplatePrompt(originCode: string): string {
  const t = getTemplate(originCode);

  return `Digital illustration of an AI agent passport book cover, flat front-facing view, PORTRAIT ORIENTATION (taller than wide, 3:4 aspect ratio), viewed straight-on with NO angle and NO perspective tilt.

Illustrated in a clean vector/flat design style with subtle gradients — NOT photorealistic, NOT 3D rendered, NOT photography. Motion graphics / animated explainer video aesthetic.

The cover is solid ${t.coverColor} with subtle noise texture. Thin ${t.accentColor} rounded border inset from edges.

Centered vertically:
1. "BASSPORT" — bold sans-serif uppercase, ${t.textColor}, wide letter-spacing
2. "AI AGENT PASSPORT" — smaller uppercase, ${t.textColor}
3. The ${t.logoDescription} — large, centered, ${t.accentColor}, clean vector
4. "${t.name.toUpperCase()}" — medium uppercase sans-serif, ${t.textColor}
5. "${t.code}" — inside a rounded pill/badge outline, ${t.textColor}

Background: solid dark charcoal (#1C1917), flat, no surface texture.

Style: Flat vector illustration, motion design aesthetic, clean edges, bold colors, digital art, 2D, no depth, no leather, no embossing, no 3D, no photorealism.`;
}
