const fs = require("node:fs");
const path = require("node:path");
const { migrateSite, validateSiteData } = require("../lib/template-schema");

const root = path.resolve(__dirname, "..");
const siteFile = path.join(root, "data", "site.json");
const backupDir = path.join(root, "data", "backups");

function timestamp() {
  return new Date().toISOString().replace(/[:.]/g, "-");
}

const original = JSON.parse(fs.readFileSync(siteFile, "utf8"));
const migrated = migrateSite(original);
const failures = validateSiteData(migrated);

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}

fs.mkdirSync(backupDir, { recursive: true });
fs.copyFileSync(siteFile, path.join(backupDir, `${timestamp()}-pre-template-migration.json`));
fs.writeFileSync(siteFile, JSON.stringify(migrated, null, 2));

console.log(`Migrated site.json to schemaVersion ${migrated.schemaVersion}.`);
console.log(`Pages: ${migrated.pages.length}`);
console.log(`Products: ${migrated.products.length}, Services: ${migrated.services.length}, Solutions: ${migrated.solutions.length}`);

