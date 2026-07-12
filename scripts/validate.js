const fs = require("node:fs");
const path = require("node:path");
const { migrateSite, validateSiteData, COLLECTION_SCHEMAS } = require("../lib/template-schema");

const root = path.resolve(__dirname, "..");
const required = [
  "server.js",
  "data/site.json",
  "data/admin.json",
  "public/styles.css",
  "public/admin.css",
  "public/admin.js",
  "public/site.js",
  "lib/template-schema.js",
  "docs/EXISTING_FEATURE_AUDIT.md",
  "docs/TEMPLATE_ARCHITECTURE.md",
  "docs/ADMIN_GUIDE.md",
  "docs/CREATING_A_NEW_CLIENT_SITE.md",
  "docs/SECTION_TYPES.md",
  "docs/DATA_SCHEMA.md",
  "docs/DEPLOYMENT.md",
  "docs/CHANGELOG_TEMPLATE_UPGRADE.md",
  "scripts/migrate-template-data.js",
  "scripts/seed-industry-demo.js",
  "scripts/optimize-images.js",
  "public/assets/images/workshop-cnc.jpg",
  "public/assets/images/injection-mold-tooling.jpg",
  "public/assets/images/fixture-tooling-setup.jpg",
  "public/assets/images/tooling-inspection.jpg",
  "public/assets/images/cad-engineering-review.jpg"
];

const failures = [];
for (const file of required) {
  if (!fs.existsSync(path.join(root, file))) failures.push(`Missing ${file}`);
}

const site = migrateSite(JSON.parse(fs.readFileSync(path.join(root, "data/site.json"), "utf8")));
if (!site.settings || !site.pages) failures.push("site.json must include settings and pages");
if (site.schemaVersion !== 2) failures.push("site.json must be migrated to schemaVersion 2");
if (!Array.isArray(site.pages) || site.pages.length < 8) failures.push("site.json must include all main pages");
if (!fs.existsSync(path.join(root, "data", "backups", "site-original-2026-07-12.json"))) failures.push("Missing original data backup");
for (const page of site.pages) {
  if (!page.slug || !page.title || !Array.isArray(page.sections)) {
    failures.push(`Invalid page structure: ${page.slug || "unknown"}`);
  }
  if (!page.path) failures.push(`Missing page path: ${page.slug}`);
  if (!page.template) failures.push(`Missing page template: ${page.slug}`);
  if (!page.headerOverrides || !page.footerOverrides) failures.push(`Missing header/footer overrides: ${page.slug}`);
}

for (const issue of validateSiteData(site)) failures.push(issue);
for (const key of Object.keys(COLLECTION_SCHEMAS)) {
  if (!Array.isArray(site[key])) failures.push(`Missing collection: ${key}`);
}
if (!Array.isArray(site.presets) || site.presets.length < 8) failures.push("Expected at least eight design presets");
if (!site.settings.design?.colors?.primary || !site.settings.design?.typography || !site.settings.design?.spacing) failures.push("Missing design token settings");
if (!site.settings.header?.topBar || !site.settings.header?.main) failures.push("Missing upgraded header settings");
if (!site.settings.footer?.layout) failures.push("Missing upgraded footer settings");
if (!site.forms?.length) failures.push("Missing enquiry form configurations");

for (const demoPath of ["/demos/aquaflow", "/demos/aquaflow-products-services", "/demos/aquaflow-solutions"]) {
  const page = site.pages.find(item => item.path === demoPath);
  if (!page) failures.push(`Missing AquaFlow demo page: ${demoPath}`);
  if (page && page.indexable !== false) failures.push(`Demo page should be no-index: ${demoPath}`);
}

function collectImages(value, output = []) {
  if (Array.isArray(value)) {
    value.forEach(item => collectImages(item, output));
  } else if (value && typeof value === "object") {
    for (const [key, nested] of Object.entries(value)) {
      if ((key === "image" || key === "src" || key === "faviconImage" || key.endsWith("Image")) && typeof nested === "string" && nested.startsWith("/")) {
        output.push(nested);
      }
      collectImages(nested, output);
    }
  }
  return output;
}

for (const image of collectImages(site)) {
  const local = image.split("?")[0];
  if (!fs.existsSync(path.join(root, "public", local.replace(/^\//, "")))) {
    failures.push(`Missing referenced image: ${image}`);
  }
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log(`Validated ${site.pages.length} editable pages and ${collectImages(site).length} image references.`);
