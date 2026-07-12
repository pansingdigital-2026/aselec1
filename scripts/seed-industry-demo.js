const fs = require("node:fs");
const path = require("node:path");
const { applyPreset, migrateSite, validateSiteData } = require("../lib/template-schema");

const root = path.resolve(__dirname, "..");
const siteFile = path.join(root, "data", "site.json");
const backupDir = path.join(root, "data", "backups");
const presetId = process.argv[2] || "aqua-teal";
const includeDemo = process.argv.includes("--with-demo");

function timestamp() {
  return new Date().toISOString().replace(/[:.]/g, "-");
}

const current = migrateSite(JSON.parse(fs.readFileSync(siteFile, "utf8")));
const next = applyPreset(current, presetId, includeDemo);
const failures = validateSiteData(next);

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}

fs.mkdirSync(backupDir, { recursive: true });
fs.copyFileSync(siteFile, path.join(backupDir, `${timestamp()}-pre-${presetId}-seed.json`));
fs.writeFileSync(siteFile, JSON.stringify(next, null, 2));

console.log(`Applied preset ${presetId}${includeDemo ? " with demo pages" : ""}.`);

