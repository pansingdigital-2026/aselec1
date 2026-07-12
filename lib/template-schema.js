const SCHEMA_VERSION = 2;

const DEFAULT_LEGACY_COLORS = {
  navy950: "#063047",
  navy900: "#07445B",
  navy800: "#0B6174",
  navy700: "#087C89",
  steel700: "#355565",
  steel500: "#6A8790",
  steel300: "#BFD6DA",
  steel200: "#DCEBEC",
  steel100: "#F1F8F7",
  paper: "#F7FBFC",
  white: "#FFFFFF",
  accent: "#17A773",
  accentDark: "#0E7B60",
  teal: "#0A9AA6"
};

const DESIGN_PRESETS = [
  {
    id: "electrical-amber",
    name: "Electrical Amber",
    description: "Fast, practical and contractor-friendly with warm amber accents.",
    colors: {
      primary: "#E07922",
      primaryDark: "#A94E12",
      secondary: "#146C78",
      accent: "#F4B23D",
      mainDark: "#102431",
      bodyText: "#2E4452",
      mutedText: "#6D8190",
      pageBackground: "#F7FAFA",
      alternateBackground: "#EEF5F4",
      cardBackground: "#FFFFFF",
      borderColor: "#D7E3E5",
      headerBackground: "#FFFFFF",
      footerBackground: "#071927",
      success: "#168A5B",
      warning: "#C97B14"
    },
    typography: { headingFont: "Arial Narrow, Inter, Segoe UI, Arial, sans-serif", bodyFont: "Inter, Segoe UI, Arial, sans-serif", headingWeight: "900", bodyWeight: "400", baseSize: "16px", headingScale: "standard", lineHeight: "standard", letterSpacing: "normal" },
    shape: { cornerStyle: "slightly-rounded", cardRadius: "8px", buttonRadius: "5px", inputRadius: "6px", imageRadius: "8px" },
    spacing: { preset: "standard", sectionPadding: "76px", containerWidth: "1180px", narrowWidth: "840px", wideWidth: "1320px" },
    buttons: { style: "solid", size: "standard" },
    defaults: { headerVariant: "solid", headerLayout: "logo-left-menu-right", heroVariant: "split", cardStyle: "standard" }
  },
  {
    id: "aqua-teal",
    name: "Aqua Teal",
    description: "Problem-led water systems, pumps, plumbing, filtration and service brands.",
    colors: {
      primary: "#028C9E",
      primaryDark: "#006B79",
      secondary: "#0C5564",
      accent: "#65C7C9",
      mainDark: "#082A33",
      bodyText: "#284B55",
      mutedText: "#6C8790",
      pageBackground: "#F4FBFB",
      alternateBackground: "#E8F6F6",
      cardBackground: "#FFFFFF",
      borderColor: "#CFE7E8",
      headerBackground: "#FFFFFF",
      footerBackground: "#06252D",
      success: "#12885C",
      warning: "#B97818"
    },
    typography: { headingFont: "Segoe UI, Inter, Arial, sans-serif", bodyFont: "Inter, Segoe UI, Arial, sans-serif", headingWeight: "800", bodyWeight: "400", baseSize: "16px", headingScale: "calm", lineHeight: "airy", letterSpacing: "normal" },
    shape: { cornerStyle: "rounded", cardRadius: "14px", buttonRadius: "999px", inputRadius: "10px", imageRadius: "14px" },
    spacing: { preset: "spacious", sectionPadding: "88px", containerWidth: "1160px", narrowWidth: "820px", wideWidth: "1340px" },
    buttons: { style: "pill", size: "standard" },
    defaults: { headerVariant: "semi-transparent", headerLayout: "logo-left-centered-menu-cta-right", heroVariant: "diagram", cardStyle: "soft" }
  },
  {
    id: "solar-yellow",
    name: "Solar Yellow",
    description: "Bright renewable-energy presentation with strong CTAs and compact proof blocks.",
    colors: {
      primary: "#E5A700",
      primaryDark: "#9D6F00",
      secondary: "#12656C",
      accent: "#FFD766",
      mainDark: "#14202B",
      bodyText: "#354657",
      mutedText: "#71808E",
      pageBackground: "#FBFAF3",
      alternateBackground: "#F3F0E3",
      cardBackground: "#FFFFFF",
      borderColor: "#E3DEC9",
      headerBackground: "#FFFFFF",
      footerBackground: "#101923",
      success: "#2D8756",
      warning: "#B7791F"
    },
    typography: { headingFont: "Inter, Segoe UI, Arial, sans-serif", bodyFont: "Inter, Segoe UI, Arial, sans-serif", headingWeight: "850", bodyWeight: "400", baseSize: "16px", headingScale: "strong", lineHeight: "standard", letterSpacing: "normal" },
    shape: { cornerStyle: "slightly-rounded", cardRadius: "10px", buttonRadius: "6px", inputRadius: "8px", imageRadius: "10px" },
    spacing: { preset: "standard", sectionPadding: "78px", containerWidth: "1180px", narrowWidth: "830px", wideWidth: "1360px" },
    buttons: { style: "solid", size: "large" },
    defaults: { headerVariant: "transparent", headerLayout: "logo-left-menu-right", heroVariant: "background-image", cardStyle: "standard" }
  },
  {
    id: "industrial-blue",
    name: "Industrial Blue",
    description: "Dense, engineered and specification-friendly for manufacturing and automation.",
    colors: {
      primary: "#2563A8",
      primaryDark: "#16477E",
      secondary: "#5D7081",
      accent: "#58A6FF",
      mainDark: "#101923",
      bodyText: "#334155",
      mutedText: "#64748B",
      pageBackground: "#F6F8FB",
      alternateBackground: "#EAF0F7",
      cardBackground: "#FFFFFF",
      borderColor: "#D3DEEA",
      headerBackground: "#FFFFFF",
      footerBackground: "#0B1220",
      success: "#17835D",
      warning: "#B86B10"
    },
    typography: { headingFont: "Arial, Inter, Segoe UI, sans-serif", bodyFont: "Inter, Segoe UI, Arial, sans-serif", headingWeight: "800", bodyWeight: "400", baseSize: "15px", headingScale: "compact", lineHeight: "dense", letterSpacing: "normal" },
    shape: { cornerStyle: "square", cardRadius: "4px", buttonRadius: "3px", inputRadius: "4px", imageRadius: "4px" },
    spacing: { preset: "compact", sectionPadding: "64px", containerWidth: "1240px", narrowWidth: "860px", wideWidth: "1440px" },
    buttons: { style: "solid", size: "compact" },
    defaults: { headerVariant: "solid", headerLayout: "contact-heavy-industrial", heroVariant: "dark-panel", cardStyle: "technical" }
  },
  {
    id: "interior-warm-neutral",
    name: "Interior Warm Neutral",
    description: "Editorial and spatial for interiors, office fit-outs and design-led services.",
    colors: {
      primary: "#9B6B45",
      primaryDark: "#6F472B",
      secondary: "#475569",
      accent: "#C79C6E",
      mainDark: "#26211E",
      bodyText: "#403832",
      mutedText: "#776A61",
      pageBackground: "#F7F4EF",
      alternateBackground: "#EFE8DE",
      cardBackground: "#FFFFFF",
      borderColor: "#DED4C7",
      headerBackground: "#FFFDF9",
      footerBackground: "#25211D",
      success: "#5F7D57",
      warning: "#AF741B"
    },
    typography: { headingFont: "Georgia, Times New Roman, serif", bodyFont: "Inter, Segoe UI, Arial, sans-serif", headingWeight: "700", bodyWeight: "400", baseSize: "16px", headingScale: "editorial", lineHeight: "airy", letterSpacing: "normal" },
    shape: { cornerStyle: "rounded", cardRadius: "12px", buttonRadius: "999px", inputRadius: "10px", imageRadius: "16px" },
    spacing: { preset: "spacious", sectionPadding: "92px", containerWidth: "1120px", narrowWidth: "760px", wideWidth: "1320px" },
    buttons: { style: "outline", size: "standard" },
    defaults: { headerVariant: "transparent", headerLayout: "centered-logo", heroVariant: "asymmetrical-editorial", cardStyle: "editorial" }
  },
  {
    id: "corporate-navy",
    name: "Corporate Navy",
    description: "Consulting, B2B services and institutional websites with calm authority.",
    colors: {
      primary: "#1E4E8C",
      primaryDark: "#153862",
      secondary: "#506172",
      accent: "#64B5D9",
      mainDark: "#0D1B2A",
      bodyText: "#334155",
      mutedText: "#69788A",
      pageBackground: "#F8FAFC",
      alternateBackground: "#EEF3F8",
      cardBackground: "#FFFFFF",
      borderColor: "#D8E1EA",
      headerBackground: "#FFFFFF",
      footerBackground: "#0D1B2A",
      success: "#198754",
      warning: "#B7791F"
    },
    typography: { headingFont: "Inter, Segoe UI, Arial, sans-serif", bodyFont: "Inter, Segoe UI, Arial, sans-serif", headingWeight: "800", bodyWeight: "400", baseSize: "16px", headingScale: "standard", lineHeight: "standard", letterSpacing: "normal" },
    shape: { cornerStyle: "slightly-rounded", cardRadius: "8px", buttonRadius: "6px", inputRadius: "6px", imageRadius: "8px" },
    spacing: { preset: "standard", sectionPadding: "80px", containerWidth: "1160px", narrowWidth: "820px", wideWidth: "1320px" },
    buttons: { style: "solid", size: "standard" },
    defaults: { headerVariant: "solid", headerLayout: "logo-left-centered-menu-cta-right", heroVariant: "centered", cardStyle: "standard" }
  },
  {
    id: "healthcare-green",
    name: "Healthcare Green",
    description: "Clean, trustworthy and accessible for healthcare equipment and clinical services.",
    colors: {
      primary: "#178A68",
      primaryDark: "#0F624C",
      secondary: "#326C7D",
      accent: "#8FD8BD",
      mainDark: "#0D2F2A",
      bodyText: "#2F4A45",
      mutedText: "#687D78",
      pageBackground: "#F5FBF8",
      alternateBackground: "#EAF6F0",
      cardBackground: "#FFFFFF",
      borderColor: "#CFE5DC",
      headerBackground: "#FFFFFF",
      footerBackground: "#0A2A26",
      success: "#178A68",
      warning: "#B7791F"
    },
    typography: { headingFont: "Segoe UI, Inter, Arial, sans-serif", bodyFont: "Inter, Segoe UI, Arial, sans-serif", headingWeight: "800", bodyWeight: "400", baseSize: "16px", headingScale: "calm", lineHeight: "airy", letterSpacing: "normal" },
    shape: { cornerStyle: "rounded", cardRadius: "12px", buttonRadius: "10px", inputRadius: "10px", imageRadius: "12px" },
    spacing: { preset: "standard", sectionPadding: "78px", containerWidth: "1140px", narrowWidth: "800px", wideWidth: "1300px" },
    buttons: { style: "soft", size: "standard" },
    defaults: { headerVariant: "solid", headerLayout: "compact", heroVariant: "minimal-internal", cardStyle: "soft" }
  },
  {
    id: "custom",
    name: "Custom",
    description: "Keep the current custom token values and edit manually.",
    colors: {},
    typography: {},
    shape: {},
    spacing: {},
    buttons: {},
    defaults: {}
  }
];

const MODULE_DEFAULTS = {
  products: true,
  services: true,
  solutions: true,
  projects: true,
  testimonials: true,
  brands: true,
  faqs: true,
  articles: true,
  enquiries: true
};

const PAGE_TEMPLATES = [
  { id: "homepage", label: "Homepage" },
  { id: "product-catalogue", label: "Product catalogue" },
  { id: "services-page", label: "Services page" },
  { id: "solutions-page", label: "Solutions page" },
  { id: "industry-page", label: "Industry page" },
  { id: "about-page", label: "About page" },
  { id: "projects-page", label: "Projects page" },
  { id: "contact-page", label: "Contact page" },
  { id: "landing-page", label: "Landing page" },
  { id: "blank-modular", label: "Blank modular page" }
];

const SECTION_TYPES = [
  "hero",
  "pageHero",
  "content",
  "richText",
  "split",
  "cards",
  "bento",
  "productCatalogue",
  "serviceListing",
  "solutionSelector",
  "alternatingRows",
  "trust",
  "statistics",
  "brandStrip",
  "process",
  "timeline",
  "comparison",
  "specTable",
  "projects",
  "caseStudy",
  "testimonials",
  "faqs",
  "articles",
  "gallery",
  "downloads",
  "contact",
  "mapContact",
  "cta",
  "ctaForm",
  "spacer"
];

const COLLECTION_SCHEMAS = {
  products: {
    label: "Products",
    singular: "Product",
    route: "products",
    titleField: "name",
    fields: [
      { name: "name", label: "Product name" },
      { name: "slug", label: "Slug" },
      { name: "status", label: "Status", type: "select", choices: ["published", "draft", "archived"] },
      { name: "category", label: "Category" },
      { name: "shortDescription", label: "Short description", type: "textarea" },
      { name: "fullDescription", label: "Full description", type: "textarea" },
      { name: "mainImage", label: "Main image", type: "image" },
      { name: "imageAlt", label: "Image alt text" },
      { name: "specifications", label: "Specifications: one Label|Value per line", type: "textarea", structured: "pairs" },
      { name: "applications", label: "Applications: one per line", type: "textarea", structured: "lines" },
      { name: "features", label: "Features: one per line", type: "textarea", structured: "lines" },
      { name: "variants", label: "Available variants: one per line", type: "textarea", structured: "lines" },
      { name: "brands", label: "Available brands: one per line", type: "textarea", structured: "lines" },
      { name: "brochure", label: "Downloadable brochure path" },
      { name: "relatedProducts", label: "Related product slugs: one per line", type: "textarea", structured: "lines" },
      { name: "relatedServices", label: "Related service slugs: one per line", type: "textarea", structured: "lines" },
      { name: "relatedSolutions", label: "Related solution slugs: one per line", type: "textarea", structured: "lines" },
      { name: "featured", label: "Featured", type: "checkbox" },
      { name: "displayOrder", label: "Display order", type: "number" },
      { name: "ctaLabel", label: "CTA label" },
      { name: "ctaDestination", label: "CTA destination" },
      { name: "seoTitle", label: "SEO title" },
      { name: "seoDescription", label: "SEO description", type: "textarea" }
    ]
  },
  services: {
    label: "Services",
    singular: "Service",
    route: "services",
    titleField: "title",
    fields: [
      { name: "title", label: "Service title" },
      { name: "slug", label: "Slug" },
      { name: "status", label: "Status", type: "select", choices: ["published", "draft", "archived"] },
      { name: "category", label: "Category" },
      { name: "summary", label: "Summary", type: "textarea" },
      { name: "fullDescription", label: "Full description", type: "textarea" },
      { name: "benefits", label: "Benefits: one per line", type: "textarea", structured: "lines" },
      { name: "scope", label: "Scope of work: one per line", type: "textarea", structured: "lines" },
      { name: "processSteps", label: "Process steps: one per line", type: "textarea", structured: "lines" },
      { name: "industriesServed", label: "Industries served: one per line", type: "textarea", structured: "lines" },
      { name: "mainImage", label: "Main image", type: "image" },
      { name: "relatedProducts", label: "Related product slugs: one per line", type: "textarea", structured: "lines" },
      { name: "relatedSolutions", label: "Related solution slugs: one per line", type: "textarea", structured: "lines" },
      { name: "relatedProjects", label: "Related project slugs: one per line", type: "textarea", structured: "lines" },
      { name: "faqs", label: "FAQ slugs: one per line", type: "textarea", structured: "lines" },
      { name: "ctaLabel", label: "CTA label" },
      { name: "ctaDestination", label: "CTA destination" },
      { name: "featured", label: "Featured", type: "checkbox" },
      { name: "displayOrder", label: "Display order", type: "number" },
      { name: "seoTitle", label: "SEO title" },
      { name: "seoDescription", label: "SEO description", type: "textarea" }
    ]
  },
  solutions: {
    label: "Solutions",
    singular: "Solution",
    route: "solutions",
    titleField: "title",
    fields: [
      { name: "problem", label: "Customer problem", type: "textarea" },
      { name: "title", label: "Solution title" },
      { name: "slug", label: "Slug" },
      { name: "status", label: "Status", type: "select", choices: ["published", "draft", "archived"] },
      { name: "shortSummary", label: "Short summary", type: "textarea" },
      { name: "detailedExplanation", label: "Detailed explanation", type: "textarea" },
      { name: "recommendedSystem", label: "Recommended system" },
      { name: "componentsUsed", label: "Components used: one per line", type: "textarea", structured: "lines" },
      { name: "howItWorks", label: "How it works: one per line", type: "textarea", structured: "lines" },
      { name: "benefits", label: "Benefits: one per line", type: "textarea", structured: "lines" },
      { name: "applications", label: "Suitable applications: one per line", type: "textarea", structured: "lines" },
      { name: "implementationSteps", label: "Implementation steps: one per line", type: "textarea", structured: "lines" },
      { name: "outcome", label: "Before/after outcome", type: "textarea" },
      { name: "mainImage", label: "Main image", type: "image" },
      { name: "diagram", label: "Supporting diagram image", type: "image" },
      { name: "relatedProducts", label: "Related product slugs: one per line", type: "textarea", structured: "lines" },
      { name: "relatedServices", label: "Related service slugs: one per line", type: "textarea", structured: "lines" },
      { name: "relatedProjects", label: "Related project slugs: one per line", type: "textarea", structured: "lines" },
      { name: "caseStudy", label: "Case study slug" },
      { name: "faqs", label: "FAQ slugs: one per line", type: "textarea", structured: "lines" },
      { name: "ctaLabel", label: "CTA label" },
      { name: "ctaDestination", label: "CTA destination" },
      { name: "featured", label: "Featured", type: "checkbox" },
      { name: "displayOrder", label: "Display order", type: "number" },
      { name: "seoTitle", label: "SEO title" },
      { name: "seoDescription", label: "SEO description", type: "textarea" }
    ]
  },
  projects: {
    label: "Projects",
    singular: "Project",
    route: "projects",
    titleField: "title",
    fields: [
      { name: "title", label: "Project title" },
      { name: "slug", label: "Slug" },
      { name: "status", label: "Status", type: "select", choices: ["published", "draft", "archived"] },
      { name: "clientName", label: "Client name" },
      { name: "hideClientName", label: "Hide client name", type: "checkbox" },
      { name: "industry", label: "Industry" },
      { name: "location", label: "Location" },
      { name: "date", label: "Date" },
      { name: "requirement", label: "Customer requirement", type: "textarea" },
      { name: "challenge", label: "Challenge", type: "textarea" },
      { name: "workCompleted", label: "Work completed", type: "textarea" },
      { name: "productsUsed", label: "Products used: one per line", type: "textarea", structured: "lines" },
      { name: "servicesUsed", label: "Services used: one per line", type: "textarea", structured: "lines" },
      { name: "solutionUsed", label: "Solution used" },
      { name: "outcome", label: "Outcome", type: "textarea" },
      { name: "results", label: "Measurable results: one per line", type: "textarea", structured: "lines" },
      { name: "mainImage", label: "Main image", type: "image" },
      { name: "testimonial", label: "Testimonial quote", type: "textarea" },
      { name: "featured", label: "Featured", type: "checkbox" },
      { name: "displayOrder", label: "Display order", type: "number" },
      { name: "seoTitle", label: "SEO title" },
      { name: "seoDescription", label: "SEO description", type: "textarea" }
    ]
  },
  testimonials: {
    label: "Testimonials",
    singular: "Testimonial",
    route: "testimonials",
    titleField: "customerName",
    fields: [
      { name: "customerName", label: "Customer name" },
      { name: "company", label: "Company" },
      { name: "role", label: "Role" },
      { name: "quote", label: "Quote", type: "textarea" },
      { name: "rating", label: "Rating", type: "number" },
      { name: "image", label: "Image", type: "image" },
      { name: "projectReference", label: "Project reference" },
      { name: "showIdentity", label: "Show identity", type: "checkbox" },
      { name: "featured", label: "Featured", type: "checkbox" },
      { name: "displayOrder", label: "Display order", type: "number" }
    ]
  },
  brands: {
    label: "Brands",
    singular: "Brand",
    route: "brands",
    titleField: "name",
    fields: [
      { name: "name", label: "Brand name" },
      { name: "slug", label: "Slug" },
      { name: "logo", label: "Logo", type: "image" },
      { name: "altText", label: "Alt text" },
      { name: "link", label: "Link" },
      { name: "category", label: "Category" },
      { name: "displayOrder", label: "Display order", type: "number" },
      { name: "featured", label: "Featured", type: "checkbox" }
    ]
  },
  faqs: {
    label: "FAQs",
    singular: "FAQ",
    route: "faqs",
    titleField: "question",
    fields: [
      { name: "question", label: "Question", type: "textarea" },
      { name: "answer", label: "Answer", type: "textarea" },
      { name: "category", label: "Category" },
      { name: "relatedPage", label: "Related page path" },
      { name: "displayOrder", label: "Display order", type: "number" },
      { name: "featured", label: "Featured", type: "checkbox" }
    ]
  },
  statistics: {
    label: "Statistics",
    singular: "Statistic",
    route: "statistics",
    titleField: "label",
    fields: [
      { name: "value", label: "Value" },
      { name: "prefix", label: "Prefix" },
      { name: "suffix", label: "Suffix" },
      { name: "label", label: "Label" },
      { name: "supportingText", label: "Supporting text", type: "textarea" },
      { name: "icon", label: "Icon or symbol" },
      { name: "displayOrder", label: "Display order", type: "number" },
      { name: "featured", label: "Featured", type: "checkbox" }
    ]
  }
};

function deepClone(value) {
  return value == null ? value : JSON.parse(JSON.stringify(value));
}

function isObject(value) {
  return value && typeof value === "object" && !Array.isArray(value);
}

function mergeDefaults(defaults, value) {
  if (Array.isArray(defaults)) return Array.isArray(value) ? deepClone(value) : deepClone(defaults);
  if (!isObject(defaults)) return value === undefined || value === null ? defaults : value;
  const out = {};
  for (const key of Object.keys(defaults)) {
    out[key] = mergeDefaults(defaults[key], isObject(value) || Array.isArray(value) ? value[key] : undefined);
  }
  if (isObject(value)) {
    for (const [key, nested] of Object.entries(value)) {
      if (!(key in out)) out[key] = deepClone(nested);
    }
  }
  return out;
}

function slugify(value) {
  return String(value || "item")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80) || "item";
}

function uniqueSlug(base, used) {
  const raw = slugify(base);
  let slug = raw;
  let index = 2;
  while (used.has(slug)) {
    slug = `${raw}-${index}`;
    index += 1;
  }
  used.add(slug);
  return slug;
}

function lines(value) {
  return Array.isArray(value) ? value : String(value || "").split(/\r?\n/).map(item => item.trim()).filter(Boolean);
}

function pairLines(value) {
  if (Array.isArray(value)) return value;
  return lines(value).map(line => {
    const [label, ...rest] = line.split("|");
    return { label: String(label || "").trim(), value: rest.join("|").trim() };
  }).filter(item => item.label || item.value);
}

function designFromLegacy(settings = {}) {
  const legacy = { ...DEFAULT_LEGACY_COLORS, ...(settings.colors || {}) };
  return {
    activePreset: "electrical-amber",
    colors: {
      primary: legacy.accent,
      primaryDark: legacy.accentDark,
      secondary: legacy.teal,
      accent: legacy.accent,
      mainDark: legacy.navy950,
      bodyText: legacy.steel700,
      mutedText: legacy.steel500,
      pageBackground: legacy.paper,
      alternateBackground: legacy.steel100,
      cardBackground: legacy.white,
      borderColor: legacy.steel200,
      headerBackground: settings.header?.backgroundColor || legacy.white,
      footerBackground: legacy.navy950,
      success: "#168A5B",
      warning: "#C97B14"
    },
    typography: {
      headingFont: "Arial Narrow, Inter, Segoe UI, Arial, sans-serif",
      bodyFont: "Inter, Segoe UI, Arial, sans-serif",
      headingWeight: "900",
      bodyWeight: "400",
      baseSize: "16px",
      headingScale: "standard",
      lineHeight: "standard",
      letterSpacing: "normal",
      googleFont: ""
    },
    shape: {
      cornerStyle: "slightly-rounded",
      cardRadius: "10px",
      buttonRadius: "5px",
      inputRadius: "6px",
      imageRadius: "10px"
    },
    spacing: {
      preset: "standard",
      sectionPadding: "78px",
      containerWidth: "1180px",
      narrowWidth: "850px",
      wideWidth: "1320px"
    },
    buttons: {
      style: "solid",
      size: "standard"
    }
  };
}

function migrateSettings(input = {}) {
  const settings = deepClone(input || {});
  settings.siteName = settings.siteName || "Business Website";
  settings.siteUrl = settings.siteUrl || "https://example.com";
  settings.descriptor = settings.descriptor || "";
  settings.logoMark = settings.logoMark || settings.siteName.slice(0, 2).toUpperCase();
  settings.logoImage = settings.logoImage || "";
  settings.faviconImage = settings.faviconImage || "";
  settings.logoDisplayHeight = settings.logoDisplayHeight || "54px";
  settings.logoHideText = Boolean(settings.logoHideText);
  settings.googleSiteVerification = settings.googleSiteVerification || "";
  settings.googleTagId = settings.googleTagId || "";
  settings.adminNotice = settings.adminNotice || "Manage this website from friendly modules. Advanced JSON remains available for fallback editing.";
  settings.colors = { ...DEFAULT_LEGACY_COLORS, ...(settings.colors || {}) };
  settings.design = mergeDefaults(designFromLegacy(settings), settings.design || {});
  settings.modules = mergeDefaults(MODULE_DEFAULTS, settings.modules || {});
  settings.contact = mergeDefaults({
    phone: "",
    whatsapp: "",
    email: "",
    address: "",
    businessHours: "",
    mapUrl: "",
    formIntro: "Share your requirement and the team will respond."
  }, settings.contact || {});
  settings.social = mergeDefaults({
    facebook: "",
    instagram: "",
    linkedin: "",
    youtube: "",
    x: ""
  }, settings.social || {});

  const oldHeader = settings.header || {};
  const oldCta = oldHeader.cta || {};
  const topBarDefault = {
    enabled: false,
    height: "compact",
    customHeight: "",
    backgroundColor: settings.design.colors.mainDark,
    textColor: "#FFFFFF",
    alignment: "split",
    showPhone: true,
    showEmail: true,
    showAddress: false,
    showBusinessHours: false,
    showSocialLinks: false,
    showAnnouncement: false,
    announcementText: "",
    announcementLink: ""
  };
  const mainDefault = {
    enabled: true,
    sticky: oldHeader.sticky !== false,
    variant: "solid",
    layout: "logo-left-menu-right",
    height: "standard",
    customHeight: "",
    logoHeight: settings.logoDisplayHeight || "54px",
    showCompanyName: !settings.logoHideText,
    showDescriptor: true,
    menuSpacing: "standard",
    navFontSize: "standard",
    showCta: Boolean(oldCta.label),
    ctaLabel: oldCta.label || "Contact",
    ctaHref: oldCta.href || "/contact",
    ctaStyle: "primary",
    showPhone: false,
    showWhatsapp: false,
    mobileMenuStyle: "dropdown",
    backgroundColor: oldHeader.backgroundColor || settings.design.colors.headerBackground,
    linkColor: oldHeader.linkColor || settings.design.colors.mainDark,
    activeColor: oldHeader.activeColor || settings.design.colors.primaryDark,
    borderColor: oldHeader.borderColor || settings.design.colors.borderColor,
    transparentTextColor: "#FFFFFF"
  };
  settings.header = {
    topBar: mergeDefaults(topBarDefault, oldHeader.topBar || {}),
    main: mergeDefaults(mainDefault, oldHeader.main || {}),
    nav: Array.isArray(oldHeader.nav) ? oldHeader.nav : [],
    dropdowns: Array.isArray(oldHeader.dropdowns) ? oldHeader.dropdowns : []
  };
  settings.header.sticky = settings.header.main.sticky;
  settings.header.backgroundColor = settings.header.main.backgroundColor;
  settings.header.linkColor = settings.header.main.linkColor;
  settings.header.activeColor = settings.header.main.activeColor;
  settings.header.borderColor = settings.header.main.borderColor;
  settings.header.cta = { label: settings.header.main.ctaLabel, href: settings.header.main.ctaHref };

  settings.footer = mergeDefaults({
    enabled: true,
    layout: "three-column",
    backgroundColor: settings.design.colors.footerBackground,
    textColor: "#C8D5DA",
    overview: "",
    columns: [],
    showContact: true,
    showSocialLinks: false,
    showMapButton: false,
    showLogo: true,
    showNewsletter: false,
    copyright: `© ${settings.siteName}. All rights reserved.`,
    legalLinks: [],
    spacing: "standard",
    height: "standard"
  }, settings.footer || {});

  settings.seo = mergeDefaults({
    siteUrl: settings.siteUrl,
    defaultSocialImage: "",
    organizationName: settings.siteName,
    businessType: "LocalBusiness",
    phone: settings.contact.phone,
    email: settings.contact.email,
    address: settings.contact.address,
    socialProfiles: [],
    defaultRobots: "index,follow",
    sitemapEnabled: true
  }, settings.seo || {});

  settings.mobile = mergeDefaults({
    stickyCallButton: false,
    stickyWhatsappButton: false,
    compactSpacing: true,
    disableAnimations: false,
    disableVideoBackgrounds: true
  }, settings.mobile || {});

  return settings;
}

function migrateButton(button = {}) {
  return {
    label: button.label || "Learn More",
    href: button.href || "#",
    style: button.style || "primary",
    ...button
  };
}

function migrateCard(card = {}, index = 0) {
  return mergeDefaults({
    title: `Card ${index + 1}`,
    text: "",
    image: "",
    mobileImage: "",
    imageAlt: "",
    icon: "",
    badge: "",
    buttonLabel: "",
    href: "",
    visibility: "both",
    mobileTitle: "",
    mobileText: "",
    featured: false,
    variant: "standard-image",
    size: "standard",
    desktopSpan: "auto",
    tall: false,
    backgroundColor: "",
    textColor: ""
  }, card || {});
}

function migrateSection(section = {}, index = 0) {
  const type = section.type || "content";
  const migrated = mergeDefaults({
    id: section.id || `${type}-${Date.now()}-${index}`,
    type,
    label: section.label || section.title || type,
    enabled: section.enabled !== false,
    visibility: { desktop: true, mobile: true, amp: true },
    theme: section.theme || "white",
    anchorId: section.anchorId || section.id || "",
    width: "standard",
    spacingTop: "standard",
    spacingBottom: "standard",
    border: "none",
    divider: "none",
    layoutVariant: "",
    desktopAlignment: "left",
    mobileAlignment: "left",
    backgroundStyle: "plain",
    backgroundImage: "",
    backgroundOverlay: "none",
    animation: "none"
  }, section || {});

  if (type === "hero") {
    Object.assign(migrated, mergeDefaults({
      variant: "split",
      heroRole: "homepage",
      heroEnabled: true,
      height: "large",
      mobileHeight: "auto",
      customMinHeight: migrated.minHeight || "",
      mobileMinHeight: "",
      textAlignment: "left",
      imagePosition: "right",
      hideImageOnMobile: true,
      mobileImage: "",
      imageAlt: "",
      showButtons: true,
      showStatistics: Array.isArray(migrated.stats) && migrated.stats.length > 0,
      showTrustPoints: false,
      showBreadcrumbs: false,
      trustPoints: [],
      badge: "",
      backgroundColor: "",
      backgroundImage: "",
      overlayIntensity: "medium",
      textColor: "",
      verticalAlign: "center",
      contentWidth: "standard",
      imageFit: "cover",
      imageFocalPosition: "center"
    }, migrated));
    migrated.buttons = (migrated.buttons || []).map(migrateButton);
    migrated.stats = (migrated.stats || []).map(item => ({ title: item.title || item.value || "", text: item.text || item.label || "" }));
  }

  if (type === "pageHero") {
    Object.assign(migrated, mergeDefaults({
      variant: "minimal-internal",
      height: "compact",
      customMinHeight: migrated.minHeight || "",
      showBreadcrumbs: true,
      textAlignment: "left"
    }, migrated));
  }

  if (["cards", "bento", "productCatalogue", "serviceListing", "solutionSelector", "projects", "testimonials", "faqs", "statistics", "brandStrip"].includes(type)) {
    migrated.layoutVariant = migrated.layoutVariant || (type === "bento" ? "bento-grid" : type === "productCatalogue" ? "catalogue-rows" : type === "solutionSelector" ? "problem-selector" : "equal-three-column");
    migrated.cardVariant = migrated.cardVariant || "standard-image";
    migrated.cardSize = migrated.cardSize || "standard";
  }

  if (Array.isArray(migrated.cards)) migrated.cards = migrated.cards.map(migrateCard);
  if (Array.isArray(migrated.steps)) migrated.steps = migrated.steps.map(migrateCard);
  if (Array.isArray(migrated.items)) migrated.items = migrated.items.map((item, itemIndex) => migrateCard(item, itemIndex));
  if (Array.isArray(migrated.actions)) migrated.actions = migrated.actions.map(migrateButton);
  if (Array.isArray(migrated.buttons)) migrated.buttons = migrated.buttons.map(migrateButton);
  return migrated;
}

function templateForPage(page = {}) {
  if (page.slug === "home" || page.path === "/") return "homepage";
  if (/product/i.test(page.slug || page.path || "")) return "product-catalogue";
  if (/service|supply/i.test(page.slug || page.path || "")) return "services-page";
  if (/solution/i.test(page.slug || page.path || "")) return "solutions-page";
  if (/project/i.test(page.slug || page.path || "")) return "projects-page";
  if (/contact/i.test(page.slug || page.path || "")) return "contact-page";
  if (/about/i.test(page.slug || page.path || "")) return "about-page";
  return "blank-modular";
}

function migratePage(page = {}, index = 0, usedPaths = new Set()) {
  const title = page.title || `Page ${index + 1}`;
  const rawSlug = page.slug || slugify(title);
  const path = page.path || (rawSlug === "home" ? "/" : `/${rawSlug}`);
  const uniquePath = usedPaths.has(path) ? `/${uniqueSlug(path, usedPaths).replace(/^\/+/, "")}` : path;
  usedPaths.add(uniquePath);
  return mergeDefaults({
    id: page.id || rawSlug,
    slug: rawSlug,
    path: uniquePath,
    title,
    navLabel: page.navLabel || title,
    status: page.status || "published",
    archived: false,
    showInNavigation: page.showInNavigation !== undefined ? page.showInNavigation : index < 8,
    navigationOrder: page.navigationOrder ?? index,
    parentNav: "",
    template: page.template || templateForPage(page),
    metaTitle: page.metaTitle || "",
    metaDescription: page.metaDescription || "",
    canonicalUrl: page.canonicalUrl || "",
    indexable: page.indexable !== false,
    follow: page.follow !== false,
    socialImage: page.socialImage || "",
    structuredDataType: page.structuredDataType || "WebPage",
    headerOverrides: {
      useGlobal: true,
      hideTopBar: false,
      hideMainHeader: false,
      forceSolid: false,
      forceTransparent: false,
      height: "global"
    },
    footerOverrides: {
      hideFooter: false
    },
    sections: []
  }, {
    ...page,
    path: uniquePath,
    sections: (page.sections || []).map(migrateSection)
  });
}

function normalizeCollection(items = [], schemaKey) {
  const schema = COLLECTION_SCHEMAS[schemaKey];
  const used = new Set();
  return (Array.isArray(items) ? items : []).map((item, index) => {
    const source = deepClone(item || {});
    const title = source[schema.titleField] || source.title || source.name || `${schema.singular} ${index + 1}`;
    source.id = source.id || `${schemaKey}-${index + 1}`;
    source[schema.titleField] = title;
    source.slug = uniqueSlug(source.slug || title, used);
    source.status = source.status || "published";
    source.displayOrder = Number(source.displayOrder ?? index + 1);
    source.featured = Boolean(source.featured);
    for (const field of schema.fields) {
      if (field.structured === "lines") source[field.name] = lines(source[field.name]);
      if (field.structured === "pairs") source[field.name] = pairLines(source[field.name]);
      if (field.type === "checkbox") source[field.name] = Boolean(source[field.name]);
    }
    return source;
  });
}

function defaultCollections() {
  return {
    products: [
      {
        name: "LED Lighting Range",
        slug: "led-lighting-range",
        category: "Lighting",
        shortDescription: "Panel lights, battens, linear lights, bulbs and decorative lighting for residential and commercial use.",
        fullDescription: "A catalogue-led range for buyers comparing wattage, finish, warranty, application and availability before quotation.",
        mainImage: "/assets/images/as-electricals/led-panel-light.jpeg",
        imageAlt: "LED panel light",
        features: ["Panel, batten, bulb and linear light options", "Suitable for home, office and retail interiors", "Brand and equivalent range discussion"],
        applications: ["Homes", "Shops", "Offices", "Renovation projects"],
        brands: ["Havells", "Finolex", "Legrand"],
        featured: true,
        displayOrder: 1,
        ctaLabel: "Ask for lighting options",
        ctaDestination: "/contact"
      },
      {
        name: "Wires and Cables",
        slug: "wires-and-cables",
        category: "Wiring",
        shortDescription: "House wires, flexible wires and cables for repair, renovation and contractor requirements.",
        mainImage: "/assets/images/as-electricals/rr-kabel-wire.jpg",
        imageAlt: "Electrical wire roll",
        features: ["Brand-led selection", "Useful for BOQ quotation", "Rating and quantity discussion"],
        applications: ["Residential wiring", "Commercial fit-outs", "Project supply"],
        brands: ["RR Kabel", "Finolex"],
        featured: true,
        displayOrder: 2,
        ctaLabel: "Share wire requirement",
        ctaDestination: "/contact"
      },
      {
        name: "Switches, Sockets and Accessories",
        slug: "switches-sockets-accessories",
        category: "Wiring Accessories",
        shortDescription: "Modular switches, sockets, plates, regulators and accessories for practical range selection.",
        mainImage: "/assets/images/as-electricals/legrand-switch-socket.jpg",
        imageAlt: "Modular switch and socket",
        features: ["Modern modular ranges", "Finish and plate discussion", "Project quantity support"],
        applications: ["Homes", "Hospitality", "Offices", "Retail spaces"],
        brands: ["Legrand"],
        displayOrder: 3,
        ctaLabel: "Request accessory quote",
        ctaDestination: "/contact"
      }
    ],
    services: [
      {
        title: "Product Sourcing Support",
        slug: "product-sourcing-support",
        category: "Supply",
        summary: "Help customers compare product ranges, brands, finishes, ratings and availability before purchase.",
        fullDescription: "A practical enquiry-led support service for electrical buyers who need clarity before quotation.",
        benefits: ["Reduces repeated product changes", "Improves quantity clarity", "Supports brand and equivalent discussion"],
        scope: ["Review requirement", "Suggest product range", "Confirm availability", "Support quotation"],
        processSteps: ["Share list or photos", "Confirm brand/rating", "Review quantities", "Prepare quotation"],
        industriesServed: ["Homes", "Shops", "Offices", "Contractors"],
        mainImage: "/assets/images/as-electricals/eikon-evo-switches.jpg",
        featured: true,
        displayOrder: 1,
        ctaLabel: "Start sourcing request",
        ctaDestination: "/contact"
      },
      {
        title: "BOQ and Project Supply Coordination",
        slug: "boq-project-supply-coordination",
        category: "Projects",
        summary: "Coordinate contractor item lists with ratings, quantities, timelines and equivalent options.",
        benefits: ["Cleaner quotations", "Better availability planning", "Works across multiple product categories"],
        scope: ["BOQ review", "Range matching", "Bulk quotation", "Supply coordination"],
        industriesServed: ["Construction", "Commercial fit-outs", "Electrical contractors"],
        mainImage: "/assets/images/as-electricals/finolex-wire.jpeg",
        featured: true,
        displayOrder: 2,
        ctaLabel: "Share BOQ",
        ctaDestination: "/contact"
      }
    ],
    solutions: [
      {
        problem: "A buyer has a room-wise electrical list but is unsure about suitable products and quantities.",
        title: "Home Renovation Material Planning",
        slug: "home-renovation-material-planning",
        shortSummary: "Turn a room-wise requirement into clearer product categories for quotation.",
        detailedExplanation: "The solution keeps the buying flow enquiry-led so brand, finish, rating and quantity decisions can be discussed before purchase.",
        recommendedSystem: "Room-wise product checklist",
        componentsUsed: ["Lighting", "Fans", "Wires", "Switches", "DB accessories"],
        howItWorks: ["Collect room-wise points", "Group by category", "Confirm ratings and finishes", "Prepare quotation"],
        benefits: ["Better planning", "Fewer missed items", "Cleaner communication with electrician"],
        applications: ["Home renovation", "Small office upgrades"],
        implementationSteps: ["Share list", "Review products", "Finalize quantities"],
        outcome: "The customer receives a cleaner material plan before electrical work starts.",
        mainImage: "/assets/images/as-electricals/linear-wall-light.png",
        featured: true,
        displayOrder: 1,
        ctaLabel: "Plan my requirement",
        ctaDestination: "/contact"
      },
      {
        problem: "A contractor needs quotation support across many electrical categories.",
        title: "Contractor BOQ Quotation Path",
        slug: "contractor-boq-quotation-path",
        shortSummary: "Convert a BOQ into a staged enquiry and supply discussion.",
        recommendedSystem: "BOQ-to-quote workflow",
        componentsUsed: ["Wires", "Switchgear", "Lighting", "Accessories"],
        howItWorks: ["Upload/share BOQ", "Check ratings and quantities", "Confirm brands/equivalents", "Quote and coordinate"],
        benefits: ["Faster quotation", "Clearer alternatives", "Reduced back-and-forth"],
        applications: ["Construction", "Commercial projects", "Fit-outs"],
        mainImage: "/assets/images/as-electricals/rr-kabel-wire.jpg",
        featured: true,
        displayOrder: 2,
        ctaLabel: "Share contractor BOQ",
        ctaDestination: "/contact"
      }
    ],
    projects: [],
    testimonials: [],
    brands: [
      { name: "Finolex", slug: "finolex", category: "Wires and lighting", displayOrder: 1, featured: true },
      { name: "RR Kabel", slug: "rr-kabel", category: "Wires and cables", displayOrder: 2, featured: true },
      { name: "Havells", slug: "havells", category: "Fans and electricals", displayOrder: 3, featured: true },
      { name: "Legrand", slug: "legrand", category: "Switches and sockets", displayOrder: 4, featured: true }
    ],
    faqs: [
      {
        question: "Can I send a BOQ or item list instead of choosing products online?",
        answer: "Yes. The website is designed for enquiry-led quotation. Share the list, preferred brands, ratings and quantities through the contact form.",
        category: "Quotation",
        relatedPage: "/contact",
        displayOrder: 1,
        featured: true
      },
      {
        question: "Can product categories be changed for another industry?",
        answer: "Yes. Products, services, solutions, sections, pages and design presets are editable from admin without changing the Node.js stack.",
        category: "Template",
        relatedPage: "/admin",
        displayOrder: 2,
        featured: true
      }
    ],
    statistics: [
      { value: "Retail", label: "Home and shop supplies", displayOrder: 1, featured: true },
      { value: "Projects", label: "BOQ and bulk sourcing", displayOrder: 2, featured: true },
      { value: "Support", label: "Product guidance", displayOrder: 3, featured: true }
    ]
  };
}

function aquaFlowDemoPages() {
  const base = {
    status: "published",
    showInNavigation: false,
    indexable: false,
    follow: false,
    headerOverrides: { useGlobal: true, forceSolid: false, forceTransparent: true, height: "standard" }
  };
  return [
    {
      ...base,
      id: "demo-aquaflow-home",
      slug: "demo-aquaflow-home",
      path: "/demos/aquaflow",
      title: "AquaFlow Systems Demo",
      navLabel: "AquaFlow Demo",
      template: "homepage",
      metaTitle: "AquaFlow Systems Demo Homepage",
      metaDescription: "Demo homepage showing a water systems layout using the same template renderer.",
      sections: [
        { id: "aquaflow-hero", type: "hero", variant: "diagram", enabled: true, theme: "dark", height: "large", eyebrow: "Pump and Water System Demo", title: "Solve Low Pressure, Overflow and Pump Reliability Problems", text: "A problem-led demo showing how the same template can become a water systems website with diagram-led storytelling.", image: "", showButtons: true, buttons: [{ label: "Diagnose a Problem", href: "/demos/aquaflow-solutions", style: "primary" }, { label: "View Systems", href: "/demos/aquaflow-products-services", style: "secondary" }], stats: [{ title: "Pressure", text: "Boosting systems" }, { title: "Control", text: "Automation panels" }, { title: "Service", text: "Site visits" }] },
        { id: "aquaflow-trust", type: "trust", enabled: true, theme: "white", layoutVariant: "overlap-strip", title: "A practical water-system workflow", items: ["Diagnose the symptom", "Match pump and controller", "Plan installation", "Maintain reliably"] },
        { id: "aquaflow-services", type: "serviceListing", enabled: true, theme: "steel", layoutVariant: "bento-grid", eyebrow: "Services", title: "Bento services for common site needs", text: "Different layout density, card geometry and sequence from the electrical homepage.", collection: "services", limit: 4 },
        { id: "aquaflow-featured-solution", type: "solutionSelector", enabled: true, theme: "white", layoutVariant: "featured-problem", eyebrow: "Featured Solution", title: "Start with the problem, not the product", text: "Customers can identify low pressure, dry running, tank overflow or repeated pump failure before asking for a quote.", collection: "solutions", limit: 4 },
        { id: "aquaflow-products", type: "productCatalogue", enabled: true, theme: "white", layoutVariant: "compact-cards", eyebrow: "Products", title: "Compact product entry cards", collection: "products", limit: 3 },
        { id: "aquaflow-case", type: "caseStudy", enabled: true, theme: "dark", layoutVariant: "dark-panel", eyebrow: "Case Study Format", title: "Dark service-story section", text: "A demonstration section for before/after outcomes, without creating false client claims." },
        { id: "aquaflow-cta", type: "cta", enabled: true, title: "Need a pump system diagnosis?", text: "Send the symptom, building type and photos for a quotation conversation.", buttons: [{ label: "Request Site Visit", href: "/contact", style: "primary" }] }
      ]
    },
    {
      ...base,
      id: "demo-aquaflow-products-services",
      slug: "demo-aquaflow-products-services",
      path: "/demos/aquaflow-products-services",
      title: "AquaFlow Products and Services Demo",
      template: "product-catalogue",
      metaTitle: "AquaFlow Products and Services Demo",
      metaDescription: "Demo catalogue page with rows, specification blocks and comparison sections.",
      headerOverrides: { useGlobal: true, forceSolid: true, forceTransparent: false, height: "compact" },
      sections: [
        { id: "aquaflow-products-hero", type: "pageHero", variant: "dark-panel", enabled: true, theme: "dark", title: "Pump Products, Controls and Services", text: "A dark internal hero with catalogue-led rows and visible categories.", showBreadcrumbs: true },
        { id: "aquaflow-category-nav", type: "trust", enabled: true, theme: "white", layoutVariant: "compact-category-strip", title: "Categories", items: ["Pressure boosting", "Transfer pumps", "Tank automation", "Maintenance"] },
        { id: "aquaflow-catalogue", type: "productCatalogue", enabled: true, theme: "white", layoutVariant: "catalogue-rows", title: "Catalogue rows with technical summaries", collection: "products", limit: 6 },
        { id: "aquaflow-specs", type: "specTable", enabled: true, theme: "steel", layoutVariant: "specification-blocks", title: "Specification blocks", text: "Use this variant for flow, head, power, controller and application notes." },
        { id: "aquaflow-comparison", type: "comparison", enabled: true, theme: "white", layoutVariant: "comparison-table", title: "Product comparison", text: "A controlled comparison layout for product or service selection." },
        { id: "aquaflow-service-list", type: "serviceListing", enabled: true, theme: "white", layoutVariant: "horizontal-rows", title: "Service list", collection: "services", limit: 6 }
      ]
    },
    {
      ...base,
      id: "demo-aquaflow-solutions",
      slug: "demo-aquaflow-solutions",
      path: "/demos/aquaflow-solutions",
      title: "AquaFlow Solutions Demo",
      template: "solutions-page",
      metaTitle: "AquaFlow Problem-led Solutions Demo",
      metaDescription: "Demo solutions page with diagnostic hero, problem selector, alternating rows and timeline.",
      sections: [
        { id: "aquaflow-solutions-hero", type: "hero", variant: "hero-with-enquiry-form", enabled: true, theme: "dark", height: "standard", title: "Choose the Water Problem You Need to Fix", text: "Problem-led navigation for low pressure, dry running, tank overflow, manual filling and repeated pump failure.", showBreadcrumbs: true, buttons: [{ label: "Send Problem", href: "/contact", style: "primary" }] },
        { id: "aquaflow-problem-selector", type: "solutionSelector", enabled: true, theme: "white", layoutVariant: "problem-selector", eyebrow: "Diagnostics", title: "Problem selector tiles", collection: "solutions", limit: 6 },
        { id: "aquaflow-alternating", type: "alternatingRows", enabled: true, theme: "steel", layoutVariant: "alternating-left-right", title: "Alternating problem and solution rows", text: "Use this structure when customers need the logic behind the recommendation." },
        { id: "aquaflow-timeline", type: "timeline", enabled: true, theme: "white", layoutVariant: "horizontal-timeline", title: "Implementation timeline", text: "Site check, selection, installation, testing and maintenance." },
        { id: "aquaflow-application-mosaic", type: "cards", enabled: true, theme: "white", layoutVariant: "asymmetrical-mosaic", title: "Application mosaic", cards: [{ title: "Apartments", text: "Uneven top-floor pressure" }, { title: "Bungalows", text: "Tank transfer and automation" }, { title: "Commercial", text: "Duty/standby reliability" }, { title: "Industrial", text: "Process water movement" }] },
        { id: "aquaflow-case-study", type: "caseStudy", enabled: true, theme: "dark", layoutVariant: "case-study-led", title: "Case-study-led solution proof", text: "A reusable structure for real project details when available." }
      ]
    }
  ].map((page, index) => migratePage(page, index + 100, new Set()));
}

function migrateSite(input = {}) {
  const source = deepClone(input || {});
  const defaults = defaultCollections();
  source.schemaVersion = SCHEMA_VERSION;
  source.settings = migrateSettings(source.settings || {});
  source.presets = Array.isArray(source.presets) && source.presets.length ? source.presets : DESIGN_PRESETS;

  const usedPaths = new Set();
  source.pages = (Array.isArray(source.pages) ? source.pages : []).map((page, index) => migratePage(page, index, usedPaths));
  if (!source.pages.length) {
    source.pages.push(migratePage({ slug: "home", path: "/", title: "Home", sections: [{ type: "hero", title: source.settings.siteName, text: source.settings.descriptor }] }, 0, usedPaths));
  }
  for (const demo of aquaFlowDemoPages()) {
    if (!source.pages.some(page => page.path === demo.path || page.slug === demo.slug)) source.pages.push(demo);
  }

  for (const key of Object.keys(COLLECTION_SCHEMAS)) {
    const existing = Array.isArray(source[key]) && source[key].length ? source[key] : defaults[key] || [];
    source[key] = normalizeCollection(existing, key);
  }

  source.articles = Array.isArray(source.articles) ? source.articles.map((article, index) => ({
    id: article.id || `article-${index + 1}`,
    slug: article.slug || slugify(article.title || `article-${index + 1}`),
    title: article.title || `Article ${index + 1}`,
    category: article.category || "",
    excerpt: article.excerpt || "",
    body: Array.isArray(article.body) ? article.body : lines(article.body),
    status: article.status || "published",
    indexable: article.indexable !== false,
    metaTitle: article.metaTitle || "",
    metaDescription: article.metaDescription || article.excerpt || "",
    socialImage: article.socialImage || ""
  })) : [];

  source.media = Array.isArray(source.media) ? source.media : [];
  source.forms = Array.isArray(source.forms) && source.forms.length ? source.forms : [
    {
      id: "general-enquiry",
      name: "General enquiry",
      enabled: true,
      fields: ["name", "phone", "email", "company", "location", "requirementType", "message"],
      spamProtection: { honeypot: true, minimumSeconds: 2 }
    },
    {
      id: "request-quotation",
      name: "Request quotation",
      enabled: true,
      fields: ["name", "phone", "email", "company", "product", "service", "message"],
      spamProtection: { honeypot: true, minimumSeconds: 2 }
    },
    {
      id: "book-site-visit",
      name: "Book site visit",
      enabled: true,
      fields: ["name", "phone", "email", "company", "location", "preferredContactMethod", "message"],
      spamProtection: { honeypot: true, minimumSeconds: 2 }
    }
  ];
  return source;
}

function validateSiteData(site = {}) {
  const failures = [];
  const paths = new Map();
  for (const page of site.pages || []) {
    if (!page.slug) failures.push(`Page missing slug: ${page.title || "untitled"}`);
    if (!page.path) failures.push(`Page missing path: ${page.slug || page.title || "untitled"}`);
    if (page.path) {
      if (paths.has(page.path)) failures.push(`Duplicate page path: ${page.path}`);
      paths.set(page.path, page.slug);
    }
  }
  for (const [key, schema] of Object.entries(COLLECTION_SCHEMAS)) {
    const seen = new Set();
    for (const item of site[key] || []) {
      const title = item[schema.titleField] || item.title || item.name || "untitled";
      if (!item.slug) failures.push(`${schema.singular} missing slug: ${title}`);
      if (seen.has(item.slug)) failures.push(`Duplicate ${schema.singular.toLowerCase()} slug: ${item.slug}`);
      seen.add(item.slug);
    }
  }
  return failures;
}

function createPageFromTemplate(templateId, title, pagePath) {
  const slug = slugify(pagePath || title);
  const path = pagePath || `/${slug}`;
  const heroTitle = title || "New Page";
  const base = {
    slug,
    path,
    title: heroTitle,
    navLabel: heroTitle,
    status: "draft",
    showInNavigation: false,
    template: templateId || "blank-modular",
    metaTitle: "",
    metaDescription: "",
    sections: []
  };
  const templates = {
    homepage: [
      { type: "hero", variant: "split", title: heroTitle, text: "Introduce the business and primary offer.", buttons: [{ label: "Contact Us", href: "/contact", style: "primary" }] },
      { type: "cards", layoutVariant: "featured-plus-two", title: "Featured services", cards: [migrateCard({ title: "Primary offer", text: "Describe the main service." }), migrateCard({ title: "Secondary offer", text: "Describe another service." }), migrateCard({ title: "Support", text: "Describe support." })] },
      { type: "cta", title: "Ready to discuss a requirement?", text: "Send a message and the team will respond.", buttons: [{ label: "Send Enquiry", href: "/contact", style: "primary" }] }
    ],
    "product-catalogue": [
      { type: "pageHero", title: heroTitle, text: "Catalogue-led product page." },
      { type: "productCatalogue", layoutVariant: "catalogue-rows", title: "Products", collection: "products" },
      { type: "contact", title: "Request product quotation", text: "Share quantities, brands and timeline." }
    ],
    "services-page": [
      { type: "pageHero", title: heroTitle, text: "Service overview." },
      { type: "serviceListing", layoutVariant: "horizontal-rows", title: "Services", collection: "services" },
      { type: "process", title: "Process", steps: [migrateCard({ title: "Discuss", text: "Share the requirement." }), migrateCard({ title: "Plan", text: "Confirm the scope." }), migrateCard({ title: "Deliver", text: "Coordinate execution." })] }
    ],
    "solutions-page": [
      { type: "hero", variant: "centered", title: heroTitle, text: "Problem-led solution page." },
      { type: "solutionSelector", layoutVariant: "problem-selector", title: "Choose a problem", collection: "solutions" },
      { type: "timeline", title: "Implementation path", text: "Show how the solution is delivered." }
    ],
    "projects-page": [
      { type: "pageHero", title: heroTitle, text: "Project and case study overview." },
      { type: "projects", layoutVariant: "project-mosaic", title: "Projects", collection: "projects" }
    ],
    "contact-page": [
      { type: "pageHero", title: heroTitle, text: "Contact the team." },
      { type: "contact", title: "Send an enquiry", text: "Share the requirement and contact details." }
    ],
    "landing-page": [
      { type: "hero", variant: "hero-with-enquiry-form", title: heroTitle, text: "Focused landing page offer.", buttons: [{ label: "Request Quote", href: "/contact", style: "primary" }] },
      { type: "trust", title: "Why choose this offer", items: ["Benefit one", "Benefit two", "Benefit three"] },
      { type: "ctaForm", title: "Get a response", text: "Collect the enquiry on this page." }
    ],
    "about-page": [
      { type: "pageHero", title: heroTitle, text: "Introduce the business." },
      { type: "split", title: "About the business", text: "Explain the business, audience and strengths." },
      { type: "trust", title: "What customers can expect", items: ["Clear communication", "Practical guidance", "Responsive support"] }
    ],
    "industry-page": [
      { type: "pageHero", title: heroTitle, text: "Industry-specific overview." },
      { type: "cards", layoutVariant: "bento-grid", title: "Industry needs", cards: [migrateCard({ title: "Need one", text: "Describe a common need." }), migrateCard({ title: "Need two", text: "Describe another need." })] },
      { type: "solutionSelector", title: "Relevant solutions", collection: "solutions" }
    ],
    "blank-modular": [
      { type: "content", title: heroTitle, text: "Start editing this modular page." }
    ]
  };
  base.sections = (templates[templateId] || templates["blank-modular"]).map(migrateSection);
  return migratePage(base, 0, new Set());
}

function applyPreset(site, presetId, withDemoContent = false) {
  const next = migrateSite(site);
  const preset = DESIGN_PRESETS.find(item => item.id === presetId) || DESIGN_PRESETS.find(item => item.id === "custom");
  if (!preset || preset.id === "custom") {
    next.settings.design.activePreset = "custom";
    return next;
  }
  next.settings.design = mergeDefaults(next.settings.design, {
    activePreset: preset.id,
    colors: preset.colors,
    typography: preset.typography,
    shape: preset.shape,
    spacing: preset.spacing,
    buttons: preset.buttons
  });
  next.settings.header.main.variant = preset.defaults.headerVariant || next.settings.header.main.variant;
  next.settings.header.main.layout = preset.defaults.headerLayout || next.settings.header.main.layout;
  if (withDemoContent && preset.id === "aqua-teal") {
    for (const demo of aquaFlowDemoPages()) {
      const index = next.pages.findIndex(page => page.slug === demo.slug);
      if (index === -1) next.pages.push(demo);
      else next.pages[index] = demo;
    }
  }
  return migrateSite(next);
}

module.exports = {
  SCHEMA_VERSION,
  DEFAULT_LEGACY_COLORS,
  DESIGN_PRESETS,
  MODULE_DEFAULTS,
  PAGE_TEMPLATES,
  SECTION_TYPES,
  COLLECTION_SCHEMAS,
  migrateSite,
  validateSiteData,
  createPageFromTemplate,
  applyPreset,
  lines,
  pairLines,
  slugify,
  deepClone
};

