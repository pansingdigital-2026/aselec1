const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const root = path.resolve(__dirname, "..");
const dataDir = path.join(root, "data");
const file = path.join(dataDir, "admin.json");

const username = process.argv[2] || "admin";
const password = process.argv[3] || "ASElectricals@2026!";
const salt = crypto.randomBytes(16).toString("hex");
const sessionSecret = crypto.randomBytes(32).toString("hex");
const iterations = 120000;
const keylen = 64;
const digest = "sha512";
const passwordHash = crypto.pbkdf2Sync(password, salt, iterations, keylen, digest).toString("hex");

fs.mkdirSync(dataDir, { recursive: true });
fs.writeFileSync(
  file,
  JSON.stringify({ username, passwordHash, salt, iterations, keylen, digest, sessionSecret }, null, 2)
);

console.log(`Admin user reset: ${username}`);
console.log(`Password: ${password}`);
console.log("Change this password before production launch.");
