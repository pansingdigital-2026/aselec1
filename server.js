const http = require("node:http");
const fs = require("node:fs");
const fsp = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const { URL } = require("node:url");
const {
  DESIGN_PRESETS,
  PAGE_TEMPLATES,
  SECTION_TYPES,
  COLLECTION_SCHEMAS,
  migrateSite,
  validateSiteData,
  createPageFromTemplate,
  applyPreset,
  lines,
  pairLines,
  slugify: schemaSlugify,
  deepClone: schemaClone
} = require("./lib/template-schema");
const {
  responsiveImageHtml,
  optimizeImageFile,
  isOptimizableImagePath,
  isGeneratedVariant,
  optimizedVariantsFor
} = require("./lib/image-optimizer");

const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, "public");
const DATA_DIR = path.join(ROOT, "data");
const SITE_FILE = path.join(DATA_DIR, "site.json");
const ADMIN_FILE = path.join(DATA_DIR, "admin.json");
const ENQUIRIES_FILE = path.join(DATA_DIR, "enquiries.json");
const BACKUP_DIR = path.join(DATA_DIR, "backups");
const UPLOAD_DIR = path.join(PUBLIC_DIR, "uploads");
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || "0.0.0.0";
const PUBLIC_BASE_URL = (process.env.PUBLIC_BASE_URL || "https://example.com").replace(/\/+$/, "");
const PUBLIC_ASSET_VERSION = "20260712-template-upgrade";
const ADMIN_ASSET_VERSION = "20260712-template-upgrade";
const MAX_UPLOAD_BYTES = Number(process.env.MAX_UPLOAD_MB || 50) * 1024 * 1024;
const ADMIN_SESSION_AGE_MS = 24 * 60 * 60 * 1000;
const SESSION_COOKIE = "site_admin_session";

const MIME = {
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".ico": "image/x-icon"
};

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return fallback;
  }
}

async function writeJson(file, value) {
  await fsp.mkdir(path.dirname(file), { recursive: true });
  await fsp.writeFile(file, JSON.stringify(value, null, 2));
}

function timestampSlug(date = new Date()) {
  return date.toISOString().replace(/[:.]/g, "-");
}

async function backupSite(label = "site-save") {
  if (!fs.existsSync(SITE_FILE)) return "";
  await fsp.mkdir(BACKUP_DIR, { recursive: true });
  const safeLabel = slugify(label).slice(0, 48) || "site-save";
  const backup = path.join(BACKUP_DIR, `${timestampSlug()}-${safeLabel}.json`);
  await fsp.copyFile(SITE_FILE, backup);
  return backup;
}

function deepClone(value) {
  return globalThis.structuredClone ? structuredClone(value) : JSON.parse(JSON.stringify(value));
}

function boolEnv(name, fallback = false) {
  const value = process.env[name];
  if (value == null || value === "") return fallback;
  return /^(1|true|yes|on)$/i.test(value);
}

function siteData() {
  return migrateSite(readJson(SITE_FILE, { settings: {}, pages: [], articles: [] }));
}

function adminData() {
  return readJson(ADMIN_FILE, {});
}

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#039;"
  })[char]);
}

function attr(value) {
  return esc(value).replace(/\n/g, " ");
}

function slugify(value) {
  return String(value || "item")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80) || "item";
}

function jsonText(value) {
  return esc(JSON.stringify(value, null, 2));
}

function colorVars(colors = {}) {
  const map = {
    navy950: "--navy-950",
    navy900: "--navy-900",
    navy800: "--navy-800",
    navy700: "--navy-700",
    steel700: "--steel-700",
    steel500: "--steel-500",
    steel300: "--steel-300",
    steel200: "--steel-200",
    steel100: "--steel-100",
    paper: "--paper",
    white: "--white",
    accent: "--accent",
    accentDark: "--accent-dark",
    teal: "--teal"
  };
  return Object.entries(map)
    .filter(([key]) => colors[key])
    .map(([key, css]) => `${css}:${colors[key]}`)
    .join(";");
}

function designVars(settings = {}) {
  const legacy = colorVars(settings.colors || {});
  const design = settings.design || {};
  const colors = design.colors || {};
  const typography = design.typography || {};
  const shape = design.shape || {};
  const spacing = design.spacing || {};
  const buttons = design.buttons || {};
  const vars = [
    legacy,
    ["--color-primary", colors.primary],
    ["--color-primary-dark", colors.primaryDark],
    ["--color-secondary", colors.secondary],
    ["--color-accent", colors.accent],
    ["--color-main-dark", colors.mainDark],
    ["--color-body-text", colors.bodyText],
    ["--color-muted-text", colors.mutedText],
    ["--color-page-bg", colors.pageBackground],
    ["--color-alt-bg", colors.alternateBackground],
    ["--color-card-bg", colors.cardBackground],
    ["--color-border", colors.borderColor],
    ["--color-header-bg", colors.headerBackground],
    ["--color-footer-bg", colors.footerBackground],
    ["--color-success", colors.success],
    ["--color-warning", colors.warning],
    ["--font-heading", typography.headingFont],
    ["--font-body", typography.bodyFont],
    ["--heading-weight", typography.headingWeight],
    ["--body-weight", typography.bodyWeight],
    ["--base-font-size", typography.baseSize],
    ["--line-height-density", typography.lineHeight === "dense" ? "1.5" : typography.lineHeight === "airy" ? "1.78" : "1.65"],
    ["--card-radius", shape.cardRadius],
    ["--button-radius", shape.buttonRadius],
    ["--input-radius", shape.inputRadius],
    ["--image-radius", shape.imageRadius],
    ["--section-padding", spacing.sectionPadding],
    ["--max", spacing.containerWidth],
    ["--narrow", spacing.narrowWidth],
    ["--wide", spacing.wideWidth],
    ["--button-style", buttons.style],
    ["--button-size", buttons.size]
  ].filter(Boolean).map(item => Array.isArray(item) ? `${item[0]}:${item[1]}` : item);
  return vars.join(";");
}

function cssColor(value, fallback) {
  const clean = String(value || "").trim();
  return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(clean) ? clean : fallback;
}

function parseCookies(req) {
  const out = {};
  for (const part of String(req.headers.cookie || "").split(";")) {
    const index = part.indexOf("=");
    if (index === -1) continue;
    out[part.slice(0, index).trim()] = decodeURIComponent(part.slice(index + 1).trim());
  }
  return out;
}

function sign(value, secret) {
  return crypto.createHmac("sha256", secret || "fallback-secret").update(value).digest("hex");
}

function encodeSessionPayload(value) {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

function decodeSessionPayload(value) {
  try {
    return JSON.parse(Buffer.from(value, "base64url").toString("utf8"));
  } catch {
    return null;
  }
}

function makeSessionCookie(admin) {
  const payload = encodeSessionPayload({ user: admin.username, createdAt: Date.now() });
  return `${payload}.${sign(payload, admin.sessionSecret)}`;
}

function isAuthed(req) {
  const admin = adminData();
  const token = parseCookies(req)[SESSION_COOKIE] || "";
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return false;
  const expected = sign(payload, admin.sessionSecret);
  if (sig.length !== expected.length) return false;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return false;
  const session = decodeSessionPayload(payload);
  if (!session || session.user !== admin.username || !session.createdAt) return false;
  return Date.now() - Number(session.createdAt) <= ADMIN_SESSION_AGE_MS;
}

function verifyPassword(password, admin) {
  if (!admin.username || !admin.passwordHash || !admin.salt) return false;
  const hash = crypto.pbkdf2Sync(
    password,
    admin.salt,
    admin.iterations || 120000,
    admin.keylen || 64,
    admin.digest || "sha512"
  ).toString("hex");
  return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(admin.passwordHash));
}

function makeAdminRecord(username, password, existing = {}) {
  const salt = crypto.randomBytes(16).toString("hex");
  const iterations = existing.iterations || 120000;
  const keylen = existing.keylen || 64;
  const digest = existing.digest || "sha512";
  const passwordHash = crypto.pbkdf2Sync(password, salt, iterations, keylen, digest).toString("hex");
  return {
    username,
    passwordHash,
    salt,
    iterations,
    keylen,
    digest,
    sessionSecret: crypto.randomBytes(32).toString("hex")
  };
}

function send(res, status, body, type = "text/html; charset=utf-8", headers = {}) {
  res.writeHead(status, { "Content-Type": type, ...headers });
  res.end(body);
}

function redirect(res, location) {
  res.writeHead(303, { Location: location });
  res.end();
}

async function readBody(req, maxBytes = MAX_UPLOAD_BYTES) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > maxBytes) throw new Error("Request body too large");
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function readForm(req) {
  const body = await readBody(req);
  return Object.fromEntries(new URLSearchParams(body.toString("utf8")));
}

async function readFormParams(req) {
  const body = await readBody(req);
  return new URLSearchParams(body.toString("utf8"));
}

async function readMultipart(req) {
  const type = req.headers["content-type"] || "";
  const match = type.match(/boundary=([^;]+)/);
  if (!match) return { fields: {}, files: [] };
  const boundary = `--${match[1]}`;
  const raw = (await readBody(req)).toString("latin1");
  const parts = raw.split(boundary).slice(1, -1);
  const fields = {};
  const files = [];
  for (let part of parts) {
    part = part.replace(/^\r\n/, "").replace(/\r\n$/, "");
    const split = part.indexOf("\r\n\r\n");
    if (split === -1) continue;
    const header = part.slice(0, split);
    let content = part.slice(split + 4);
    content = content.replace(/\r\n$/, "");
    const name = /name="([^"]+)"/.exec(header)?.[1];
    const filename = /filename="([^"]*)"/.exec(header)?.[1];
    const contentType = /Content-Type:\s*([^\r\n]+)/i.exec(header)?.[1] || "application/octet-stream";
    if (!name) continue;
    if (filename) {
      files.push({ name, filename, contentType, buffer: Buffer.from(content, "latin1") });
    } else {
      fields[name] = Buffer.from(content, "latin1").toString("utf8");
    }
  }
  return { fields, files };
}

function assetFiles() {
  const dirs = [path.join(PUBLIC_DIR, "assets", "images"), UPLOAD_DIR];
  return dirs.flatMap(dir => {
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir)
      .filter(file => /\.(jpe?g|png|svg|webp|ico)$/i.test(file))
      .filter(file => !isGeneratedVariant(file))
      .map(file => {
        const rel = "/" + path.relative(PUBLIC_DIR, path.join(dir, file)).replaceAll(path.sep, "/");
        const stat = fs.statSync(path.join(dir, file));
        return { path: rel, name: file, size: stat.size, uploaded: rel.startsWith("/uploads/") };
      });
  });
}

function githubConfig() {
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "";
  const repo = process.env.GITHUB_REPO || "";
  const branch = process.env.GITHUB_BRANCH || "main";
  const root = String(process.env.GITHUB_SYNC_ROOT || "").replace(/^\/+|\/+$/g, "");
  return {
    token,
    repo,
    branch,
    root,
    enabled: boolEnv("GITHUB_SYNC_ENABLED", Boolean(token && repo)),
    auto: boolEnv("GITHUB_AUTO_SYNC", true),
    includeUploads: boolEnv("GITHUB_SYNC_INCLUDE_UPLOADS", true),
    includeAdmin: boolEnv("GITHUB_SYNC_INCLUDE_ADMIN", false),
    committerName: process.env.GITHUB_COMMITTER_NAME || "Website Admin",
    committerEmail: process.env.GITHUB_COMMITTER_EMAIL || "admin@example.com"
  };
}

function githubRepoPath(relPath, config = githubConfig()) {
  const clean = String(relPath || "").replace(/^\/+/, "");
  return config.root ? `${config.root}/${clean}` : clean;
}

function encodeRepoPath(repoPath) {
  return repoPath.split("/").map(encodeURIComponent).join("/");
}

function githubHeaders(config) {
  return {
    Authorization: `Bearer ${config.token}`,
    Accept: "application/vnd.github+json",
    "Content-Type": "application/json",
    "User-Agent": "node-template-admin-sync",
    "X-GitHub-Api-Version": "2022-11-28"
  };
}

async function githubContentsRequest(config, method, repoPath, body = null, ref = false) {
  const query = ref ? `?ref=${encodeURIComponent(config.branch)}` : "";
  const url = `https://api.github.com/repos/${config.repo}/contents/${encodeRepoPath(repoPath)}${query}`;
  const response = await fetch(url, {
    method,
    headers: githubHeaders(config),
    body: body ? JSON.stringify(body) : undefined
  });
  if (response.status === 404) return null;
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) {
    throw new Error(data?.message || `GitHub ${method} ${repoPath} failed with ${response.status}`);
  }
  return data;
}

function localSyncFiles() {
  const config = githubConfig();
  const files = [{ rel: "data/site.json", file: SITE_FILE }];
  if (config.includeAdmin) files.push({ rel: "data/admin.json", file: ADMIN_FILE });
  if (config.includeUploads && fs.existsSync(UPLOAD_DIR)) {
    fs.readdirSync(UPLOAD_DIR)
      .filter(name => /\.(jpe?g|png|svg|webp|ico)$/i.test(name))
      .sort()
      .forEach(name => files.push({ rel: `public/uploads/${name}`, file: path.join(UPLOAD_DIR, name) }));
  }
  return files.filter(item => fs.existsSync(item.file));
}

async function deleteStaleGitHubUploads(config, result, message) {
  if (!config.includeUploads) return;
  const remoteDir = githubRepoPath("public/uploads", config);
  const remote = await githubContentsRequest(config, "GET", remoteDir, null, true);
  if (!Array.isArray(remote)) return;
  const localNames = new Set(fs.existsSync(UPLOAD_DIR) ? fs.readdirSync(UPLOAD_DIR) : []);
  for (const item of remote) {
    if (item.type !== "file" || localNames.has(item.name)) continue;
    await githubContentsRequest(config, "DELETE", item.path, {
      message: `${message}: remove ${item.path}`,
      sha: item.sha,
      branch: config.branch,
      committer: { name: config.committerName, email: config.committerEmail }
    });
    result.deleted.push(item.path);
  }
}

async function syncToGitHub(reason = "Admin content sync") {
  const config = githubConfig();
  if (!config.enabled) throw new Error("GitHub sync is disabled. Set GITHUB_SYNC_ENABLED=true.");
  if (!config.token || !config.repo) throw new Error("GitHub sync needs GITHUB_TOKEN and GITHUB_REPO.");
  const message = `${reason} ${new Date().toISOString()}`;
  const result = { repo: config.repo, branch: config.branch, root: config.root, synced: [], deleted: [] };
  for (const item of localSyncFiles()) {
    const repoPath = githubRepoPath(item.rel, config);
    const existing = await githubContentsRequest(config, "GET", repoPath, null, true);
    const body = {
      message: `${message}: ${item.rel}`,
      content: fs.readFileSync(item.file).toString("base64"),
      branch: config.branch,
      committer: { name: config.committerName, email: config.committerEmail }
    };
    if (existing?.sha) body.sha = existing.sha;
    await githubContentsRequest(config, "PUT", repoPath, body);
    result.synced.push(repoPath);
  }
  await deleteStaleGitHubUploads(config, result, message);
  return result;
}

async function autoSyncNotice(reason) {
  const config = githubConfig();
  if (!config.enabled || !config.auto) return "";
  try {
    const result = await syncToGitHub(reason);
    return ` GitHub auto-sync complete (${result.synced.length} uploaded, ${result.deleted.length} deleted).`;
  } catch (error) {
    console.error(error);
    return ` GitHub auto-sync failed: ${error.message}`;
  }
}

function firstValue(params, key, fallback = "") {
  const value = params.get(key);
  return value == null ? fallback : value;
}

function allValues(params, key) {
  return params.getAll(key).map(value => String(value || "").trim());
}

function checkboxParam(params, key, fallback = false) {
  if (params.has(`${key}__present`) || params.has(key)) return params.get(key) === "on";
  return fallback;
}

function linesToArray(value) {
  return String(value || "")
    .split(/\r?\n/)
    .map(item => item.trim())
    .filter(Boolean);
}

function applyCommonSection(section, params) {
  section.id = firstValue(params, "id", section.id || `${section.type}-${Date.now()}`).trim() || `${section.type}-${Date.now()}`;
  section.label = firstValue(params, "label", section.label || section.title || section.type);
  section.enabled = params.get("enabled") === "on";
  const existingVisibility = section.visibility || {};
  section.visibility = {
    desktop: params.has("showDesktop") ? params.get("showDesktop") === "on" : existingVisibility.desktop !== false,
    mobile: params.has("showMobile") ? params.get("showMobile") === "on" : existingVisibility.mobile !== false,
    amp: params.has("showAmp") ? params.get("showAmp") === "on" : existingVisibility.amp !== false
  };
  section.theme = firstValue(params, "theme", section.theme || "white");
  section.eyebrow = firstValue(params, "eyebrow", "");
  section.title = firstValue(params, "title", "");
  section.text = firstValue(params, "text", "");
  section.anchorId = firstValue(params, "anchorId", section.anchorId || "");
  section.width = firstValue(params, "width", section.width || "standard");
  section.spacingTop = firstValue(params, "spacingTop", section.spacingTop || "standard");
  section.spacingBottom = firstValue(params, "spacingBottom", section.spacingBottom || "standard");
  section.layoutVariant = firstValue(params, "layoutVariant", section.layoutVariant || "");
  section.desktopAlignment = firstValue(params, "desktopAlignment", section.desktopAlignment || "left");
  section.mobileAlignment = firstValue(params, "mobileAlignment", section.mobileAlignment || "left");
  section.backgroundStyle = firstValue(params, "backgroundStyle", section.backgroundStyle || "plain");
  section.backgroundImage = firstValue(params, "backgroundImage", section.backgroundImage || "");
  section.backgroundOverlay = firstValue(params, "backgroundOverlay", section.backgroundOverlay || "none");
  section.border = firstValue(params, "border", section.border || "none");
  section.divider = firstValue(params, "divider", section.divider || "none");
  section.animation = firstValue(params, "animation", section.animation || "none");
}

function rowsFromParams(params, prefix, fields) {
  const columns = fields.map(field => allValues(params, `${prefix}${field}`));
  const max = Math.max(0, ...columns.map(values => values.length));
  const rows = [];
  for (let index = 0; index < max; index += 1) {
    const row = {};
    let hasValue = false;
    fields.forEach((field, fieldIndex) => {
      const value = columns[fieldIndex][index] || "";
      row[field.charAt(0).toLowerCase() + field.slice(1)] = value;
      if (value && field !== "Visibility") hasValue = true;
    });
    if (hasValue) rows.push(row);
  }
  return rows;
}

function buildSectionFromFriendly(existing, params) {
  const section = { ...existing };
  applyCommonSection(section, params);
  if (["hero", "split", "projects"].includes(section.type)) {
    section.image = firstValue(params, "image", section.image || "");
  }
  if (["hero", "pageHero"].includes(section.type)) {
    section.variant = firstValue(params, "variant", section.variant || (section.type === "hero" ? "split" : "minimal-internal"));
    section.height = firstValue(params, "height", section.height || "standard");
    section.minHeight = firstValue(params, "minHeight", section.minHeight || "");
    section.customMinHeight = firstValue(params, "customMinHeight", section.customMinHeight || section.minHeight || "");
    section.mobileMinHeight = firstValue(params, "mobileMinHeight", section.mobileMinHeight || "");
    section.textAlignment = firstValue(params, "textAlignment", section.textAlignment || "left");
    section.showBreadcrumbs = checkboxParam(params, "showBreadcrumbs", section.showBreadcrumbs !== false);
  }
  if (["hero", "cta"].includes(section.type)) {
    section.buttons = rowsFromParams(params, "button", ["Label", "Href", "Style"]);
  }
  if (section.type === "hero") {
    section.heroEnabled = checkboxParam(params, "heroEnabled", section.heroEnabled !== false);
    section.imagePosition = firstValue(params, "imagePosition", section.imagePosition || "right");
    section.mobileImage = firstValue(params, "mobileImage", section.mobileImage || "");
    section.imageAlt = firstValue(params, "imageAlt", section.imageAlt || "");
    section.hideImageOnMobile = checkboxParam(params, "hideImageOnMobile", Boolean(section.hideImageOnMobile));
    section.showButtons = checkboxParam(params, "showButtons", section.showButtons !== false);
    section.showStatistics = checkboxParam(params, "showStatistics", section.showStatistics !== false);
    section.showTrustPoints = checkboxParam(params, "showTrustPoints", Boolean(section.showTrustPoints));
    section.badge = firstValue(params, "badge", section.badge || "");
    section.backgroundColor = firstValue(params, "backgroundColor", section.backgroundColor || "");
    section.overlayIntensity = firstValue(params, "overlayIntensity", section.overlayIntensity || "medium");
    section.textColor = firstValue(params, "textColor", section.textColor || "");
    section.verticalAlign = firstValue(params, "verticalAlign", section.verticalAlign || "center");
    section.contentWidth = firstValue(params, "contentWidth", section.contentWidth || "standard");
    section.imageFit = firstValue(params, "imageFit", section.imageFit || "cover");
    section.imageFocalPosition = firstValue(params, "imageFocalPosition", section.imageFocalPosition || "center");
    section.stats = rowsFromParams(params, "stat", ["Title", "Text"]);
    section.trustPoints = linesToArray(firstValue(params, "trustPoints", ""));
  }
  if (section.type === "split") {
    section.paragraphs = linesToArray(firstValue(params, "paragraphs", ""));
    section.bullets = linesToArray(firstValue(params, "bullets", ""));
  }
  if (section.type === "cards") {
    section.cardVariant = firstValue(params, "cardVariant", section.cardVariant || "standard-image");
    section.cardSize = firstValue(params, "cardSize", section.cardSize || "standard");
    section.cards = rowsFromParams(params, "card", ["Visibility", "Image", "Title", "Text", "Href", "MobileImage", "MobileTitle", "MobileText"]);
    section.actions = rowsFromParams(params, "action", ["Label", "Href", "Style"]);
  }
  if (section.type === "trust") {
    section.items = linesToArray(firstValue(params, "items", ""));
  }
  if (section.type === "process") {
    section.steps = rowsFromParams(params, "step", ["Visibility", "Image", "Title", "Text", "MobileImage", "MobileTitle", "MobileText"]);
    section.actions = rowsFromParams(params, "action", ["Label", "Href", "Style"]);
  }
  if (section.type === "projects") {
    section.items = rowsFromParams(params, "project", ["Visibility", "Title", "Industry", "Requirement", "Role", "Challenge", "Outcome", "Image", "MobileImage", "MobileTitle", "MobileText"]);
    section.actions = rowsFromParams(params, "action", ["Label", "Href", "Style"]);
  }
  if (section.type === "articles") {
    section.limit = Number(firstValue(params, "limit", section.limit || 3)) || 3;
    section.actions = rowsFromParams(params, "action", ["Label", "Href", "Style"]);
  }
  if (section.type === "contact") {
    section.requirementTypes = linesToArray(firstValue(params, "requirementTypes", ""));
  }
  return section;
}

async function saveUpload(file) {
  if (!file || !file.buffer.length) return "";
  const ext = path.extname(file.filename).toLowerCase() || ".jpg";
  const allowedExt = /\.(jpe?g|png|webp|svg|ico)$/i.test(ext);
  const allowedMime = /^image\/(jpeg|png|webp|svg\+xml|x-icon|vnd\.microsoft\.icon)$/.test(file.contentType);
  if (!allowedExt && !allowedMime) throw new Error("Only JPG, PNG, WEBP, SVG, and ICO image uploads are allowed.");
  await fsp.mkdir(UPLOAD_DIR, { recursive: true });
  const base = slugify(path.basename(file.filename, ext));
  const name = `${Date.now()}-${base}${ext}`;
  const savedFile = path.join(UPLOAD_DIR, name);
  await fsp.writeFile(savedFile, file.buffer);
  if (isOptimizableImagePath(savedFile)) {
    try {
      const result = await optimizeImageFile(savedFile);
      if (!result.optimized && result.reason !== "sharp unavailable") console.warn(`Image optimization skipped for ${name}: ${result.reason}`);
    } catch (error) {
      console.warn(`Image optimization failed for ${name}: ${error.message}`);
    }
  }
  return `/uploads/${name}`;
}

function findPage(data, pathname) {
  return data.pages.find(page => page.status !== "draft" && !page.archived && (page.path === pathname || (page.slug !== "home" && `/${page.slug}` === pathname)));
}

function buttonHtml(button) {
  const style = String(button.style || "primary");
  const cls = style === "secondary" ? "btn btn-secondary" : style === "outline" ? "btn btn-outline" : style === "soft" ? "btn btn-soft" : "btn";
  return `<a class="${cls}" href="${attr(button.href || "#")}">${esc(button.label || "Learn More")}</a>`;
}

function imageHtml(src, altText = "", options = {}) {
  return responsiveImageHtml(PUBLIC_DIR, src, altText, options);
}

function gridCountClass(base, items = []) {
  return `${base} grid-count-${items.length}`;
}

function cardImage(image) {
  return image ? `<div class="card-image">${imageHtml(image, "", { sizes: "(max-width: 760px) 96px, 33vw" })}</div>` : "";
}

function projectImage(image) {
  return image ? `<div class="project-image">${imageHtml(image, "", { sizes: "(max-width: 760px) 96px, 33vw" })}</div>` : "";
}

function modeIsMobile(mode = "desktop") {
  return mode === "mobile" || mode === "amp";
}

function itemVisibleFor(item, mode = "desktop") {
  const visibility = String(item.visibility || "both").toLowerCase();
  if (modeIsMobile(mode)) return visibility !== "desktop";
  return visibility !== "mobile";
}

function itemsForMode(items = [], mode = "desktop") {
  return items.filter(item => itemVisibleFor(item, mode));
}

function mobileOverride(item, key, mode = "desktop") {
  if (!modeIsMobile(mode)) return item[key] || "";
  const mobileKey = `mobile${key.charAt(0).toUpperCase()}${key.slice(1)}`;
  return item[mobileKey] || item[key] || "";
}

function compactCardClass(mode = "desktop") {
  return modeIsMobile(mode) ? " mobile-compact-card" : "";
}

function normalCardHtml(card, mode = "desktop") {
  const image = mobileOverride(card, "image", mode);
  const title = mobileOverride(card, "title", mode);
  const text = mobileOverride(card, "text", mode);
  const variant = card.variant || card.cardStyle || "standard-image";
  const size = card.size || "standard";
  const style = [card.backgroundColor ? `--card-custom-bg:${cssColor(card.backgroundColor, card.backgroundColor)}` : "", card.textColor ? `--card-custom-text:${cssColor(card.textColor, card.textColor)}` : ""].filter(Boolean).join(";");
  const badge = card.badge ? `<span class="card-badge">${esc(card.badge)}</span>` : "";
  const icon = card.icon ? `<span class="card-icon">${esc(card.icon)}</span>` : "";
  const action = card.buttonLabel || card.href ? `<a class="text-link" href="${attr(card.href || "#")}">${esc(card.buttonLabel || "View Details")}</a>` : "";
  return `<article class="card image-card card-variant-${attr(variant)} card-size-${attr(size)}${card.featured ? " is-featured" : ""}${compactCardClass(mode)}" ${style ? `style="${attr(style)}"` : ""}>${cardImage(image)}<div class="card-body">${badge}${icon}<h3>${esc(title)}</h3><p>${esc(text)}</p>${action}</div></article>`;
}

function processStepHtml(step, mode = "desktop") {
  const image = mobileOverride(step, "image", mode);
  const title = mobileOverride(step, "title", mode);
  const text = mobileOverride(step, "text", mode);
  return `<article class="process-step image-card${compactCardClass(mode)}">${cardImage(image)}<div class="card-body"><h3>${esc(title)}</h3><p>${esc(text)}</p></div></article>`;
}

function projectCardHtml(item, mode = "desktop") {
  const image = mobileOverride(item, "image", mode);
  const title = mobileOverride(item, "title", mode);
  const mobileText = item.mobileText || item.requirement || item.outcome || item.role || "";
  if (modeIsMobile(mode)) {
    return `<article class="card project-card mobile-compact-card">${projectImage(image)}<div class="project-body"><span class="tag">${esc(item.industry || "Project")}</span><h3>${esc(title)}</h3>${mobileText ? `<p>${esc(mobileText)}</p>` : ""}</div></article>`;
  }
  return `<article class="card project-card">${projectImage(image)}<div class="project-body"><span class="tag">${esc(item.industry || "Project")}</span><h3>${esc(title)}</h3><ul class="detail-list">${item.requirement ? `<li><strong>Requirement:</strong> ${esc(item.requirement)}</li>` : ""}${item.role ? `<li><strong>Work supported:</strong> ${esc(item.role)}</li>` : ""}${item.challenge ? `<li><strong>Key challenge:</strong> ${esc(item.challenge)}</li>` : ""}${item.outcome ? `<li><strong>Result:</strong> ${esc(item.outcome)}</li>` : ""}</ul></div></article>`;
}

function cssSize(value, fallback = "54px") {
  const clean = String(value || fallback).trim();
  return /^(auto|[0-9.]+(px|rem|em|%|vh|vw))$/i.test(clean) ? clean : fallback;
}

function heroStyle(section) {
  const preset = {
    none: "",
    compact: "320px",
    standard: "480px",
    large: "640px",
    fullscreen: "calc(100vh - 96px)"
  };
  const minHeight = cssSize(section.customMinHeight || section.minHeight || preset[section.height] || "", "");
  return minHeight ? ` style="--hero-min-height:${attr(minHeight)}"` : "";
}

function heightClass(value = "standard") {
  return `height-${String(value || "standard").replace(/[^a-z0-9-]/gi, "-")}`;
}

function sectionVisibleFor(section, mode = "desktop") {
  const visibility = section.visibility || {};
  if (mode === "mobile") return visibility.mobile !== false;
  if (mode === "amp") return visibility.amp !== false;
  return visibility.desktop !== false;
}

function viewMode(req, url) {
  const requested = String(url.searchParams.get("view") || "").toLowerCase();
  if (["desktop", "mobile", "amp"].includes(requested)) return requested;
  if (url.searchParams.get("amp") === "1") return "amp";
  const ua = String(req.headers["user-agent"] || "");
  return /Android|iPhone|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(ua) ? "mobile" : "desktop";
}

function sectionHead(section) {
  const actions = (section.actions || section.buttons || []).map(buttonHtml).join("");
  return `<div class="section-head"><div>${section.eyebrow ? `<div class="eyebrow">${esc(section.eyebrow)}</div>` : ""}<h2>${esc(section.title || "")}</h2>${section.text ? `<p>${esc(section.text)}</p>` : ""}</div>${actions ? `<div class="section-actions">${actions}</div>` : ""}</div>`;
}

function themeClass(section) {
  const theme = section.theme === "dark" ? "section-dark grid-pattern" : section.theme === "steel" ? "section-steel" : "section-white";
  const width = `section-width-${section.width || "standard"}`;
  const top = `space-top-${section.spacingTop || "standard"}`;
  const bottom = `space-bottom-${section.spacingBottom || "standard"}`;
  const layout = section.layoutVariant ? `layout-${section.layoutVariant}` : "";
  const border = section.border && section.border !== "none" ? `section-border-${section.border}` : "";
  const divider = section.divider && section.divider !== "none" ? `section-divider-${section.divider}` : "";
  return ["section", theme, width, top, bottom, layout, border, divider].filter(Boolean).join(" ");
}

function containerClass(section) {
  if (section.width === "full") return "container container-full";
  if (section.width === "wide") return "container container-wide";
  if (section.width === "narrow") return "container container-narrow";
  return "container";
}

function collectionLabel(key) {
  return COLLECTION_SCHEMAS[key]?.label || key || "Items";
}

function publishedItems(items = []) {
  return items
    .filter(item => item.status !== "draft" && item.status !== "archived")
    .sort((a, b) => Number(a.displayOrder || 0) - Number(b.displayOrder || 0));
}

function sectionCollection(section, data, fallbackKey) {
  const key = section.collection || fallbackKey;
  return publishedItems(data[key] || []).slice(0, Number(section.limit || 99)).map(item => ({ ...item, collectionKey: key }));
}

function itemTitle(item) {
  return item.name || item.title || item.question || item.label || "Item";
}

function itemText(item) {
  return item.shortDescription || item.summary || item.shortSummary || item.problem || item.answer || item.supportingText || item.excerpt || item.fullDescription || item.text || "";
}

function itemImage(item) {
  return item.mainImage || item.image || item.logo || "";
}

function itemHref(item) {
  if (item.ctaDestination) return item.ctaDestination;
  if (item.collectionKey === "products") return `/products#${attr(item.slug)}`;
  if (item.collectionKey === "services") return `/project-supply#${attr(item.slug)}`;
  if (item.collectionKey === "solutions") return `/demos/aquaflow-solutions#${attr(item.slug)}`;
  return "#";
}

function itemCardHtml(item, mode = "desktop", variant = "standard-image") {
  const card = {
    title: itemTitle(item),
    text: itemText(item),
    image: itemImage(item),
    imageAlt: item.imageAlt || item.altText || "",
    href: itemHref(item),
    buttonLabel: item.ctaLabel || "",
    badge: item.category || item.industry || "",
    featured: item.featured,
    variant,
    size: item.featured ? "featured" : "standard"
  };
  return normalCardHtml(card, mode);
}

function productRowsHtml(items) {
  return `<div class="catalogue-list">${items.map(item => `<article id="${attr(item.slug)}" class="catalogue-row"><div>${item.category ? `<span class="tag">${esc(item.category)}</span>` : ""}<h3>${esc(item.name)}</h3><p>${esc(item.shortDescription || item.fullDescription || "")}</p>${(item.features || []).length ? `<ul class="mini-list">${item.features.slice(0, 3).map(feature => `<li>${esc(feature)}</li>`).join("")}</ul>` : ""}</div>${item.mainImage ? imageHtml(item.mainImage, item.imageAlt || item.name, { sizes: "(max-width: 760px) 92vw, 180px" }) : ""}<a class="btn btn-outline" href="${attr(item.ctaDestination || "/contact")}">${esc(item.ctaLabel || "Request Quote")}</a></article>`).join("")}</div>`;
}

function serviceRowsHtml(items) {
  return `<div class="row-list">${items.map(item => `<article id="${attr(item.slug)}" class="service-row"><div><span class="tag">${esc(item.category || "Service")}</span><h3>${esc(item.title)}</h3><p>${esc(item.summary || item.fullDescription || "")}</p></div>${(item.benefits || []).length ? `<ul class="mini-list">${item.benefits.slice(0, 4).map(benefit => `<li>${esc(benefit)}</li>`).join("")}</ul>` : ""}<a class="text-link" href="${attr(item.ctaDestination || "/contact")}">${esc(item.ctaLabel || "Discuss Service")}</a></article>`).join("")}</div>`;
}

function solutionSelectorHtml(items) {
  return `<div class="problem-grid">${items.map(item => `<article id="${attr(item.slug)}" class="problem-card"><span class="tag">Problem</span><h3>${esc(item.problem || item.title)}</h3><p>${esc(item.shortSummary || item.detailedExplanation || "")}</p><strong>${esc(item.title)}</strong><a class="text-link" href="${attr(item.ctaDestination || "/contact")}">${esc(item.ctaLabel || "Ask about this")}</a></article>`).join("")}</div>`;
}

function faqHtml(items) {
  return `<div class="faq-list">${items.map(item => `<details><summary>${esc(item.question)}</summary><p>${esc(item.answer)}</p></details>`).join("")}</div>`;
}

function brandStripHtml(items) {
  return `<div class="brand-strip">${items.map(item => `<a class="brand-chip" href="${attr(item.link || "#")}">${item.logo ? imageHtml(item.logo, item.altText || item.name, { sizes: "160px" }) : `<span>${esc(item.name)}</span>`}</a>`).join("")}</div>`;
}

function statisticsHtml(items) {
  return `<div class="stat-grid">${items.map(item => `<div class="stat-card">${item.icon ? `<span class="card-icon">${esc(item.icon)}</span>` : ""}<strong>${esc((item.prefix || "") + item.value + (item.suffix || ""))}</strong><span>${esc(item.label)}</span>${item.supportingText ? `<p>${esc(item.supportingText)}</p>` : ""}</div>`).join("")}</div>`;
}

function renderSection(section, data, mode = "desktop") {
  if (!section.enabled || !sectionVisibleFor(section, mode)) return "";
  switch (section.type) {
    case "hero": {
      if (section.heroEnabled === false || section.variant === "none") return "";
      const variant = section.variant || "split";
      const image = modeIsMobile(mode) && section.mobileImage ? section.mobileImage : section.image;
      const hideMobileImage = modeIsMobile(mode) && section.hideImageOnMobile;
      const visual = image && !hideMobileImage ? `<div class="hero-visual hero-image-${attr(section.imagePosition || "right")}">${imageHtml(image, section.imageAlt || "", { loading: "eager", sizes: "(max-width: 760px) 92vw, 46vw" })}<aside class="hero-panel">${section.showStatistics === false ? "" : (section.stats || []).map(item => `<div class="hero-panel-item"><strong>${esc(item.title)}</strong><span>${esc(item.text)}</span></div>`).join("")}</aside></div>` : "";
      const trust = section.showTrustPoints && (section.trustPoints || []).length ? `<div class="hero-trust">${section.trustPoints.map(point => `<span>${esc(point)}</span>`).join("")}</div>` : "";
      const diagram = variant === "diagram" ? `<div class="system-diagram" aria-hidden="true"><span>Source</span><span>Control</span><span>Output</span></div>` : "";
      return `<section class="compact-hero grid-pattern hero-${attr(variant)} ${heightClass(section.height)} align-${attr(section.textAlignment || "left")}"${heroStyle(section)}><div class="container hero-inner"><div>${section.showBreadcrumbs ? `<div class="breadcrumbs"><a href="/">Home</a> / <span>${esc(section.title)}</span></div>` : ""}${section.badge ? `<span class="hero-badge">${esc(section.badge)}</span>` : ""}${section.eyebrow ? `<div class="eyebrow">${esc(section.eyebrow)}</div>` : ""}<h1>${esc(section.title)}</h1><p>${esc(section.text)}</p>${section.showButtons === false ? "" : `<div class="hero-actions">${(section.buttons || []).map(buttonHtml).join("")}</div>`}${trust}</div>${diagram || visual}</div></section>`;
    }
    case "pageHero": {
      const variant = section.variant || "minimal-internal";
      return `<section class="page-hero grid-pattern page-hero-${attr(variant)} ${heightClass(section.height)} align-${attr(section.textAlignment || "left")}"${heroStyle(section)}><div class="container">${section.showBreadcrumbs === false ? "" : `<div class="breadcrumbs"><a href="/">Home</a> / <span>${esc(section.title)}</span></div>`}${section.eyebrow ? `<div class="eyebrow">${esc(section.eyebrow)}</div>` : ""}<h1>${esc(section.title)}</h1>${section.text ? `<p>${esc(section.text)}</p>` : ""}</div></section>`;
    }
    case "split":
      return `<section class="${themeClass(section)}"><div class="container split"><div class="split-copy">${section.eyebrow ? `<div class="eyebrow">${esc(section.eyebrow)}</div>` : ""}<h2>${esc(section.title)}</h2><p>${esc(section.text || "")}</p>${(section.paragraphs || []).map(p => `<p>${esc(p)}</p>`).join("")}${section.bullets ? `<ul class="feature-list">${section.bullets.map(item => `<li>${esc(item)}</li>`).join("")}</ul>` : ""}</div>${section.image ? `<div class="image-frame">${imageHtml(section.image, section.imageAlt || "", { sizes: "(max-width: 760px) 92vw, 50vw" })}</div>` : ""}</div></section>`;
    case "cards": {
      const cards = itemsForMode(section.cards || [], mode);
      return `<section class="${themeClass(section)}"><div class="${containerClass(section)}">${sectionHead(section)}<div class="${gridCountClass("card-grid", cards)}">${cards.map(card => normalCardHtml({ ...card, variant: card.variant || section.cardVariant, size: card.size || section.cardSize }, mode)).join("")}</div></div></section>`;
    }
    case "bento": {
      const cards = itemsForMode(section.cards || [], mode);
      return `<section class="${themeClass(section)}"><div class="${containerClass(section)}">${sectionHead(section)}<div class="bento-grid">${cards.map(card => normalCardHtml({ ...card, variant: card.variant || "large-featured" }, mode)).join("")}</div></div></section>`;
    }
    case "productCatalogue": {
      const items = sectionCollection(section, data, "products");
      const content = section.layoutVariant === "catalogue-rows" ? productRowsHtml(items) : `<div class="${gridCountClass("card-grid", items)}">${items.map(item => itemCardHtml(item, mode, "product-card")).join("")}</div>`;
      return `<section class="${themeClass(section)}"><div class="${containerClass(section)}">${sectionHead({ ...section, title: section.title || collectionLabel("products") })}${content}</div></section>`;
    }
    case "serviceListing": {
      const items = sectionCollection(section, data, "services");
      const content = section.layoutVariant === "horizontal-rows" ? serviceRowsHtml(items) : `<div class="${gridCountClass("card-grid", items)}">${items.map(item => itemCardHtml(item, mode, "horizontal-card")).join("")}</div>`;
      return `<section class="${themeClass(section)}"><div class="${containerClass(section)}">${sectionHead({ ...section, title: section.title || collectionLabel("services") })}${content}</div></section>`;
    }
    case "solutionSelector": {
      const items = sectionCollection(section, data, "solutions");
      return `<section class="${themeClass(section)}"><div class="${containerClass(section)}">${sectionHead({ ...section, title: section.title || collectionLabel("solutions") })}${solutionSelectorHtml(items)}</div></section>`;
    }
    case "alternatingRows": {
      const items = sectionCollection(section, data, "solutions");
      return `<section class="${themeClass(section)}"><div class="${containerClass(section)}">${sectionHead(section)}<div class="alternating-rows">${(items.length ? items : section.items || []).map((item, index) => `<article class="alternating-row ${index % 2 ? "is-reversed" : ""}"><div><span class="tag">${esc(item.category || item.industry || "Solution")}</span><h3>${esc(itemTitle(item))}</h3><p>${esc(itemText(item))}</p></div>${itemImage(item) ? imageHtml(itemImage(item), item.imageAlt || itemTitle(item), { sizes: "(max-width: 760px) 92vw, 42vw" }) : `<div class="diagram-card">Plan ${index + 1}</div>`}</article>`).join("")}</div></div></section>`;
    }
    case "trust":
      return `<section class="${themeClass(section)}"><div class="${containerClass(section)}">${sectionHead(section)}<div class="trust-strip">${(section.items || []).map((item, index) => `<div class="trust-item"><span class="trust-index">${String(index + 1).padStart(2, "0")}</span>${esc(item)}</div>`).join("")}</div></div></section>`;
    case "statistics": {
      const items = sectionCollection(section, data, "statistics");
      return `<section class="${themeClass(section)}"><div class="${containerClass(section)}">${sectionHead(section)}${statisticsHtml(items.length ? items : section.items || [])}</div></section>`;
    }
    case "brandStrip": {
      const items = sectionCollection(section, data, "brands");
      return `<section class="${themeClass(section)}"><div class="${containerClass(section)}">${sectionHead(section)}${brandStripHtml(items)}</div></section>`;
    }
    case "process": {
      const steps = itemsForMode(section.steps || [], mode);
      return `<section class="${themeClass(section)}"><div class="container">${sectionHead(section)}<div class="${gridCountClass("process-grid", steps)}">${steps.map(step => processStepHtml(step, mode)).join("")}</div></div></section>`;
    }
    case "projects":
      return `<section class="${themeClass(section)}"><div class="${containerClass(section)}">${sectionHead(section)}<div class="${gridCountClass("project-grid", itemsForMode(section.items || sectionCollection(section, data, "projects"), mode))}">${itemsForMode(section.items || sectionCollection(section, data, "projects"), mode).map(item => projectCardHtml(item, mode)).join("")}</div></div></section>`;
    case "caseStudy":
      return `<section class="${themeClass(section)}"><div class="${containerClass(section)}"><div class="case-study-panel">${sectionHead(section)}${section.image ? imageHtml(section.image, section.imageAlt || "", { sizes: "(max-width: 760px) 92vw, 70vw" }) : ""}</div></div></section>`;
    case "testimonials": {
      const items = sectionCollection(section, data, "testimonials");
      return `<section class="${themeClass(section)}"><div class="${containerClass(section)}">${sectionHead(section)}<div class="${gridCountClass("card-grid", items)}">${items.map(item => `<article class="card testimonial-card"><p>${esc(item.quote)}</p>${item.showIdentity !== false ? `<strong>${esc(item.customerName || "Customer")}</strong><span>${esc([item.role, item.company].filter(Boolean).join(", "))}</span>` : ""}</article>`).join("")}</div></div></section>`;
    }
    case "faqs": {
      const items = sectionCollection(section, data, "faqs");
      return `<section class="${themeClass(section)}"><div class="${containerClass(section)}">${sectionHead(section)}${faqHtml(items)}</div></section>`;
    }
    case "timeline": {
      const items = section.items && section.items.length ? section.items : [{ title: "Discover", text: "Understand the requirement." }, { title: "Specify", text: "Choose the right fit." }, { title: "Deliver", text: "Coordinate the work." }];
      return `<section class="${themeClass(section)}"><div class="${containerClass(section)}">${sectionHead(section)}<div class="timeline">${items.map((item, index) => `<article><span>${String(index + 1).padStart(2, "0")}</span><h3>${esc(item.title)}</h3><p>${esc(item.text)}</p></article>`).join("")}</div></div></section>`;
    }
    case "comparison":
    case "specTable":
      return `<section class="${themeClass(section)}"><div class="${containerClass(section)}">${sectionHead(section)}<div class="comparison-table"><div>Option</div><div>Best for</div><div>Notes</div><div>Standard</div><div>Simple requirements</div><div>Editable from this section's JSON.</div><div>Advanced</div><div>Technical or project needs</div><div>Use product/service modules for real data.</div></div></div></section>`;
    case "gallery":
      return `<section class="${themeClass(section)}"><div class="${containerClass(section)}">${sectionHead(section)}<div class="gallery-grid">${(section.images || []).map(image => imageHtml(image.src || image, image.alt || "", { sizes: "(max-width: 760px) 92vw, 25vw" })).join("")}</div></div></section>`;
    case "downloads":
      return `<section class="${themeClass(section)}"><div class="${containerClass(section)}">${sectionHead(section)}<div class="download-list">${(section.items || []).map(item => `<a class="download-card" href="${attr(item.href || "#")}"><strong>${esc(item.title)}</strong><span>${esc(item.text || "Download resource")}</span></a>`).join("")}</div></div></section>`;
    case "articles": {
      const articles = (data.articles || []).slice(0, section.limit || 3);
      return `<section class="${themeClass(section)}"><div class="container">${sectionHead(section)}<div class="article-grid">${articles.map(article => `<article class="card article-card"><div class="article-meta">${esc(article.category || "Article")}</div><h3>${esc(article.title)}</h3><p>${esc(article.excerpt)}</p><a class="text-link" href="/articles/${attr(article.slug)}">Read Article</a></article>`).join("")}</div></div></section>`;
    }
    case "contact":
      return `<section class="${themeClass(section)}"><div class="container contact-layout"><aside class="contact-panel">${section.eyebrow ? `<div class="eyebrow">${esc(section.eyebrow)}</div>` : ""}<h2>${esc(section.title)}</h2><p>${esc(section.text)}</p><ul class="contact-list"><li><span class="contact-label">Phone</span><a href="tel:${attr((data.settings.contact.phone || "").replace(/[^0-9+]/g, ""))}">${esc(data.settings.contact.phone)}</a></li><li><span class="contact-label">WhatsApp</span><a href="https://wa.me/${attr((data.settings.contact.whatsapp || "").replace(/[^0-9]/g, ""))}">${esc(data.settings.contact.whatsapp)}</a></li><li><span class="contact-label">Email</span><a href="mailto:${attr(data.settings.contact.email)}">${esc(data.settings.contact.email)}</a></li><li><span class="contact-label">Address</span>${esc(data.settings.contact.address)}</li></ul><div class="map-placeholder">${data.settings.contact.mapUrl ? `<a class="btn btn-secondary" href="${attr(data.settings.contact.mapUrl)}">Open Google Map</a>` : "Add a Google Maps link from admin."}</div></aside><div class="content-card"><h2>Project Enquiry Form</h2><p class="muted">${esc(data.settings.contact.formIntro)}</p><form class="contact-form" method="post" action="/contact"><input type="hidden" name="formStartedAt" value="${Date.now()}"><label class="hp-field">Website<input name="website" tabindex="-1" autocomplete="off"></label><div class="form-row"><label>Name *</label><input name="name" required></div><div class="form-row"><label>Company</label><input name="company"></div><div class="form-row"><label>Phone *</label><input name="phone" required></div><div class="form-row"><label>Email</label><input name="email" type="email"></div><div class="form-row"><label>Industry</label><input name="industry"></div><div class="form-row"><label>Requirement Type</label><select name="requirementType">${(section.requirementTypes || []).map(type => `<option>${esc(type)}</option>`).join("")}</select></div><div class="form-row form-full"><label>Message *</label><textarea name="message" required></textarea></div><div class="form-full"><button class="btn" type="submit">Send Requirement</button></div></form></div></div></section>`;
    case "mapContact":
    case "ctaForm":
      return renderSection({ ...section, type: "contact" }, data, mode);
    case "cta":
      return `<section class="section-tight cta-band grid-pattern"><div class="container cta-inner"><div><div class="eyebrow">Start a Conversation</div><h2>${esc(section.title)}</h2><p>${esc(section.text)}</p></div><div>${(section.buttons || []).map(buttonHtml).join("")}</div></div></section>`;
    case "spacer":
      return `<div class="section-spacer ${heightClass(section.height || "compact")}"></div>`;
    case "content":
    case "richText":
    default:
      return `<section class="${themeClass(section)}"><div class="${containerClass({ ...section, width: section.width || "narrow" })} content-narrow">${section.eyebrow ? `<div class="eyebrow">${esc(section.eyebrow)}</div>` : ""}<h2>${esc(section.title || "")}</h2>${section.text ? `<p>${esc(section.text)}</p>` : ""}</div></section>`;
  }
}

function topBar(data, page) {
  const settings = data.settings;
  const top = settings.header?.topBar || {};
  const overrides = page?.headerOverrides || {};
  if (!top.enabled || overrides.hideTopBar) return "";
  const contact = settings.contact || {};
  const social = settings.social || {};
  const socials = Object.entries(social).filter(([, href]) => href).map(([name, href]) => `<a href="${attr(href)}">${esc(name)}</a>`).join("");
  return `<div class="top-bar top-bar-${attr(top.height || "compact")} align-${attr(top.alignment || "split")}" style="--top-bar-bg:${attr(cssColor(top.backgroundColor, "#071927"))};--top-bar-text:${attr(cssColor(top.textColor, "#ffffff"))};${top.customHeight ? `--top-bar-height:${attr(cssSize(top.customHeight, ""))};` : ""}"><div class="container top-bar-inner"><div>${top.showAnnouncement && top.announcementText ? `<a href="${attr(top.announcementLink || "#")}">${esc(top.announcementText)}</a>` : ""}${top.showBusinessHours && contact.businessHours ? `<span>${esc(contact.businessHours)}</span>` : ""}</div><div>${top.showPhone && contact.phone ? `<a href="tel:${attr(contact.phone.replace(/[^0-9+]/g, ""))}">${esc(contact.phone)}</a>` : ""}${top.showEmail && contact.email ? `<a href="mailto:${attr(contact.email)}">${esc(contact.email)}</a>` : ""}${top.showAddress && contact.address ? `<span>${esc(contact.address)}</span>` : ""}${top.showSocialLinks ? socials : ""}</div></div></div>`;
}

function header(data, page) {
  const settings = data.settings;
  const currentPath = page?.path || "/";
  const overrides = page?.headerOverrides || {};
  const main = settings.header?.main || settings.header || {};
  if (main.enabled === false || overrides.hideMainHeader) return topBar(data, page);
  const forcedVariant = overrides.forceTransparent ? "transparent" : overrides.forceSolid ? "solid" : main.variant || "solid";
  const effectiveMain = { ...main, variant: forcedVariant, height: overrides.height && overrides.height !== "global" ? overrides.height : main.height };
  const nav = settings.header.nav || [];
  const headerCss = headerStyle(effectiveMain || {});
  const logo = settings.logoImage
    ? `<img class="brand-logo-img" src="${attr(settings.logoImage)}" alt="${attr(settings.siteName || "Business logo")}" style="--logo-display-height:${attr(cssSize(effectiveMain.logoHeight || settings.logoDisplayHeight || "54px"))}">`
    : `<span class="brand-mark">${esc(settings.logoMark || "C")}</span>`;
  const brandCopy = !effectiveMain.showCompanyName || settings.logoHideText ? "" : `<span class="brand-copy"><span class="brand-text">${esc(settings.siteName || "Business Website")}</span>${effectiveMain.showDescriptor === false ? "" : `<span class="brand-subtitle">${esc(settings.descriptor || "")}</span>`}</span>`;
  const navHtml = nav.map(item => {
    const children = item.children || item.items || [];
    const active = currentPath === item.href || children.some(child => currentPath === child.href);
    return `<li class="${children.length ? "has-dropdown" : ""}"><a class="${active ? "active" : ""}" href="${attr(item.href || "#")}">${esc(item.label)}</a>${children.length ? `<ul>${children.map(child => `<li><a class="${currentPath === child.href ? "active" : ""}" href="${attr(child.href || "#")}">${esc(child.label)}</a></li>`).join("")}</ul>` : ""}</li>`;
  }).join("");
  const cta = effectiveMain.showCta === false ? "" : `<a class="btn header-cta btn-${attr(effectiveMain.ctaStyle || "primary")}" href="${attr(effectiveMain.ctaHref || settings.header.cta?.href || "/contact")}">${esc(effectiveMain.ctaLabel || settings.header.cta?.label || "Contact")}</a>`;
  const phone = effectiveMain.showPhone && settings.contact.phone ? `<a class="header-pill" href="tel:${attr(settings.contact.phone.replace(/[^0-9+]/g, ""))}">${esc(settings.contact.phone)}</a>` : "";
  const whatsapp = effectiveMain.showWhatsapp && settings.contact.whatsapp ? `<a class="header-pill" href="https://wa.me/${attr(settings.contact.whatsapp.replace(/[^0-9]/g, ""))}">WhatsApp</a>` : "";
  return `${topBar(data, page)}<header class="site-header is-${attr(effectiveMain.variant || "solid")} layout-${attr(effectiveMain.layout || "logo-left-menu-right")} height-${attr(effectiveMain.height || "standard")} ${effectiveMain.sticky ? "is-sticky" : ""}" style="${attr(headerCss)}"><div class="container header-inner"><a class="brand" href="/">${logo}${brandCopy}</a><button class="menu-toggle" type="button" aria-expanded="false" aria-controls="primary-navigation"><span></span><span></span><span></span><span class="screen-reader-text">Toggle navigation</span></button><nav id="primary-navigation" class="main-nav" aria-label="Primary navigation"><ul>${navHtml}</ul></nav><div class="header-actions">${phone}${whatsapp}${cta}</div></div></header>`;
}

function headerStyle(header = {}) {
  const height = header.customHeight ? cssSize(header.customHeight, "") : "";
  return [
    ["--header-bg", cssColor(header.backgroundColor, "#ffffff")],
    ["--header-link", cssColor(header.linkColor, "#063047")],
    ["--header-active", cssColor(header.activeColor, "#0E7B60")],
    ["--header-border", cssColor(header.borderColor, "#DCEBEC")],
    ["--header-transparent-text", cssColor(header.transparentTextColor, "#ffffff")],
    height ? ["--header-custom-height", height] : null
  ].filter(Boolean).map(([key, value]) => `${key}:${value}`).join(";");
}

function footer(data, page = {}) {
  const settings = data.settings;
  if (settings.footer?.enabled === false || page.footerOverrides?.hideFooter) return "";
  const columns = settings.footer.columns || [];
  const social = Object.entries(settings.social || {}).filter(([, href]) => href).map(([name, href]) => `<li><a href="${attr(href)}">${esc(name)}</a></li>`).join("");
  const legal = (settings.footer.legalLinks || []).map(link => `<a href="${attr(link.href || "#")}">${esc(link.label || "Legal")}</a>`).join("");
  const contact = settings.footer.showContact === false ? "" : `<div><h3>Contact</h3><ul><li><a href="tel:${attr((settings.contact.phone || "").replace(/[^0-9+]/g, ""))}">${esc(settings.contact.phone)}</a></li><li><a href="mailto:${attr(settings.contact.email)}">${esc(settings.contact.email)}</a></li><li>${esc(settings.contact.address)}</li>${settings.footer.showMapButton && settings.contact.mapUrl ? `<li><a href="${attr(settings.contact.mapUrl)}">Open Map</a></li>` : ""}</ul>${settings.footer.showSocialLinks && social ? `<ul class="footer-social">${social}</ul>` : ""}</div>`;
  const brand = settings.footer.showLogo === false ? "" : `<div><h3>${esc(settings.siteName || "Business Website")}</h3><p>${esc(settings.footer.overview)}</p>${settings.footer.showNewsletter ? `<form class="newsletter-form"><label>Email<input type="email" placeholder="Email address"></label><button class="btn" type="button">Join</button></form>` : ""}</div>`;
  return `<footer class="site-footer footer-${attr(settings.footer.layout || "three-column")} footer-space-${attr(settings.footer.spacing || "standard")}" style="--footer-bg:${attr(cssColor(settings.footer.backgroundColor, "#06141f"))};--footer-text:${attr(cssColor(settings.footer.textColor, "#b9cbd0"))}"><div class="container"><div class="footer-grid">${brand}${columns.map(column => `<div><h3>${esc(column.title)}</h3><ul>${(column.links || []).map(link => `<li><a href="${attr(link.href)}">${esc(link.label)}</a></li>`).join("")}</ul></div>`).join("")}${contact}</div><div class="footer-bottom"><span>${esc(settings.footer.copyright)}</span>${legal ? `<span>${legal}</span>` : ""}</div></div></footer>`;
}

function trackingHead(settings = {}) {
  const parts = [];
  const verification = String(settings.googleSiteVerification || "").trim();
  const tagId = String(settings.googleTagId || "").trim();
  if (verification) parts.push(`<meta name="google-site-verification" content="${attr(verification)}">`);
  if (/^(G|GT|AW|DC)-[A-Z0-9-]+$/i.test(tagId)) {
    parts.push(`<script async src="https://www.googletagmanager.com/gtag/js?id=${attr(tagId)}"></script>`);
    parts.push(`<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag("js",new Date());gtag("config","${attr(tagId)}");</script>`);
  }
  return parts.join("");
}

function faviconHead(settings = {}) {
  const favicon = String(settings.faviconImage || "").trim();
  if (!favicon) return "";
  const ext = path.extname(favicon.split("?")[0]).toLowerCase();
  const type = ext === ".svg" ? "image/svg+xml" : ext === ".ico" ? "image/x-icon" : ext === ".webp" ? "image/webp" : "image/png";
  const apple = ext === ".png" ? `<link rel="apple-touch-icon" href="${attr(favicon)}">` : "";
  return `<link rel="icon" type="${attr(type)}" href="${attr(favicon)}">${apple}`;
}

function xmlEsc(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&apos;"
  })[char]);
}

function publicBaseUrl(data) {
  return String(data.settings?.seo?.siteUrl || data.settings?.siteUrl || PUBLIC_BASE_URL).replace(/\/+$/, "");
}

function sitemapXml(data) {
  const baseUrl = publicBaseUrl(data);
  const urls = [
    ...(data.pages || []).filter(page => page.status !== "draft" && !page.archived && page.indexable !== false).map(page => page.path || `/${page.slug}`),
    ...(data.articles || []).filter(article => article.status !== "draft" && article.indexable !== false).map(article => `/articles/${article.slug}`)
  ];
  const unique = [...new Set(urls.filter(Boolean))];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${unique.map(urlPath => `  <url><loc>${xmlEsc(baseUrl + urlPath)}</loc></url>`).join("\n")}\n</urlset>\n`;
}

function robotsTxt(data) {
  const setting = data.settings?.seo?.defaultRobots || "index,follow";
  const disallow = /noindex|disallow/i.test(setting) ? "Disallow: /" : "Allow: /";
  return `User-agent: *\n${disallow}\nSitemap: ${publicBaseUrl(data)}/sitemap.xml\n`;
}

function layout(data, page, body) {
  const title = page.metaTitle || `${page.title} | ${data.settings.siteName}`;
  const baseUrl = publicBaseUrl(data);
  const canonical = page.canonicalUrl || baseUrl + (page.path || "/");
  const robots = `${page.indexable === false ? "noindex" : "index"},${page.follow === false ? "nofollow" : "follow"}`;
  const socialImage = page.socialImage || data.settings.seo?.defaultSocialImage || "";
  const socialUrl = socialImage ? (socialImage.startsWith("http") ? socialImage : baseUrl + socialImage) : "";
  const structured = {
    "@context": "https://schema.org",
    "@type": page.structuredDataType || data.settings.seo?.businessType || "Organization",
    name: data.settings.seo?.organizationName || data.settings.siteName,
    url: baseUrl,
    telephone: data.settings.contact.phone,
    email: data.settings.contact.email,
    address: data.settings.contact.address
  };
  return `<!doctype html><html lang="en" style="${attr(designVars(data.settings))}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${attr(page.metaDescription || "")}"><meta name="robots" content="${attr(robots)}"><link rel="canonical" href="${attr(canonical)}"><meta property="og:title" content="${attr(title)}"><meta property="og:description" content="${attr(page.metaDescription || "")}"><meta property="og:url" content="${attr(canonical)}"><meta property="og:type" content="website">${socialUrl ? `<meta property="og:image" content="${attr(socialUrl)}"><meta name="twitter:card" content="summary_large_image">` : ""}${faviconHead(data.settings)}${trackingHead(data.settings)}<link rel="stylesheet" href="/styles.css?v=${PUBLIC_ASSET_VERSION}"><script type="application/ld+json">${JSON.stringify(structured)}</script></head><body><a class="skip-link" href="#content">Skip to content</a>${header(data, page)}<main id="content">${body}</main>${footer(data, page)}${data.settings.mobile?.stickyCallButton && data.settings.contact.phone ? `<a class="mobile-sticky-call" href="tel:${attr(data.settings.contact.phone.replace(/[^0-9+]/g, ""))}">Call</a>` : ""}${data.settings.mobile?.stickyWhatsappButton && data.settings.contact.whatsapp ? `<a class="mobile-sticky-whatsapp" href="https://wa.me/${attr(data.settings.contact.whatsapp.replace(/[^0-9]/g, ""))}">WhatsApp</a>` : ""}<script src="/site.js?v=${PUBLIC_ASSET_VERSION}" defer></script></body></html>`;
}

function renderPage(data, page, mode = "desktop") {
  return layout(data, page, (page.sections || []).map(section => renderSection(section, data, mode)).join(""));
}

function renderArticle(data, article) {
  const page = { path: `/articles/${article.slug}`, title: article.title, metaTitle: `${article.title} | ${data.settings.siteName}`, metaDescription: article.excerpt };
  const body = `<section class="page-hero grid-pattern"><div class="container"><div class="breadcrumbs"><a href="/">Home</a> / <a href="/articles">Articles</a></div><div class="eyebrow">${esc(article.category)}</div><h1>${esc(article.title)}</h1><p>${esc(article.excerpt)}</p></div></section><section class="section section-white"><article class="container content-narrow entry-content">${(article.body || []).map(p => `<p>${esc(p)}</p>`).join("")}</article></section>`;
  return layout(data, page, body);
}

function adminLayout(title, body, req) {
  const authed = isAuthed(req);
  const data = siteData();
  const modules = [
    ["Dashboard", "/admin"],
    ["Pages", "/admin/pages"],
    ["Global Design", "/admin/design"],
    ["Header", "/admin/header"],
    ["Footer", "/admin/footer"],
    ["Products", "/admin/collections/products"],
    ["Services", "/admin/collections/services"],
    ["Solutions", "/admin/collections/solutions"],
    ["Projects", "/admin/collections/projects"],
    ["Testimonials", "/admin/collections/testimonials"],
    ["Brands", "/admin/collections/brands"],
    ["FAQs", "/admin/collections/faqs"],
    ["Articles", "/admin/articles"],
    ["Enquiries", "/admin/enquiries"],
    ["Images", "/admin/assets"],
    ["SEO & Tracking", "/admin/seo"],
    ["Presets", "/admin/presets"],
    ["GitHub Sync", "/admin/github-sync"],
    ["Admin Account", "/admin/account"]
  ];
  const nav = modules.map(([label, href]) => `<a href="${attr(href)}">${esc(label)}</a>`).join("");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)} | ${esc(data.settings.siteName)} Admin</title><link rel="stylesheet" href="/admin.css?v=${ADMIN_ASSET_VERSION}"><script src="/admin.js?v=${ADMIN_ASSET_VERSION}" defer></script></head><body><header class="admin-top"><a href="/admin"><strong>${esc(data.settings.siteName)} Admin</strong></a>${authed ? `<nav><a href="/">View Site</a>${nav}<form method="post" action="/admin/logout"><button>Logout</button></form></nav>` : ""}</header><main class="admin-shell">${body}</main></body></html>`;
}

function help(text) {
  return text ? `<small class="help">${esc(text)}</small>` : "";
}

function field(label, name, value = "", options = {}) {
  const type = options.type || "text";
  const classes = options.className ? ` class="${attr(options.className)}"` : "";
  if (type === "textarea") {
    return `<label>${esc(label)}${help(options.help)}<textarea name="${attr(name)}"${classes}>${esc(value || "")}</textarea></label>`;
  }
  if (type === "checkbox") {
    return `<label class="check-field"><input type="hidden" name="${attr(name)}__present" value="1"><input type="checkbox" name="${attr(name)}" ${value ? "checked" : ""}> <span>${esc(label)}</span>${help(options.help)}</label>`;
  }
  if (type === "select") {
    return `<label>${esc(label)}${help(options.help)}<select name="${attr(name)}"${classes}>${(options.choices || []).map(choice => {
      const item = typeof choice === "string" ? { label: choice, value: choice } : choice;
      return `<option value="${attr(item.value)}" ${String(item.value) === String(value || "") ? "selected" : ""}>${esc(item.label)}</option>`;
    }).join("")}</select></label>`;
  }
  if (type === "color") {
    return `<label>${esc(label)}${help(options.help)}<span class="color-row"><input type="color" name="${attr(name)}" value="${attr(value || "#000000")}"><code>${esc(value || "")}</code></span></label>`;
  }
  return `<label>${esc(label)}${help(options.help)}<input type="${attr(type)}" name="${attr(name)}" value="${attr(value || "")}"${classes}></label>`;
}

function imageField(label, name, value, assets, helpText = "Choose an existing image path, paste one, or upload from the Images page.") {
  const options = [`<option value="">No image</option>`].concat(assets.map(asset => `<option value="${attr(asset.path)}" ${asset.path === value ? "selected" : ""}>${esc(asset.path)}</option>`)).join("");
  return `<div class="image-picker"><label>${esc(label)}${help(helpText)}<input class="image-path" name="${attr(name)}" value="${attr(value || "")}"></label><div class="image-picker-row">${value ? `<img src="${attr(value)}" alt="">` : `<div class="image-empty">No image</div>`}<select class="image-select">${options}</select></div></div>`;
}

function lowerField(name) {
  return name.charAt(0).toLowerCase() + name.slice(1);
}

function rowHtml(prefix, fields, row = {}, assets = []) {
  return `<div class="repeat-row">${fields.map(item => {
    const key = lowerField(item.name);
    const value = row[key] ?? item.defaultValue ?? "";
    const name = `${prefix}${item.name}`;
    if (item.type === "textarea") return `<label>${esc(item.label)}<textarea name="${attr(name)}">${esc(value)}</textarea></label>`;
    if (item.type === "select") return field(item.label, name, value, { type: "select", choices: item.choices || [] });
    if (item.type === "image") return imageField(item.label, name, value, assets, item.help);
    return field(item.label, name, value, { type: item.type || "text" });
  }).join("")}<button type="button" class="mini danger remove-row">Remove</button></div>`;
}

function repeatable(title, prefix, fields, rows = [], assets = []) {
  const empty = rows.length ? "" : `<div class="empty-repeatable">No ${esc(title.toLowerCase())} yet. Use Add when you want one.</div>`;
  return `<div class="repeatable" data-repeatable><div class="repeatable-head"><h4>${esc(title)}</h4><button type="button" class="mini add-row">Add ${esc(title.replace(/s$/, ""))}</button></div><div class="repeat-list">${rows.map(row => rowHtml(prefix, fields, row, assets)).join("")}${empty}</div><template>${rowHtml(prefix, fields, {}, assets)}</template></div>`;
}

function sectionFriendlyFields(section, assets) {
  const visibility = section.visibility || {};
  const widthChoices = ["full", "wide", "standard", "narrow"];
  const spacingChoices = ["none", "small", "standard", "large", "extra-large"];
  const alignmentChoices = ["left", "center", "right"];
  const layoutChoices = ["", "equal-two-column", "equal-three-column", "equal-four-column", "featured-plus-two", "featured-plus-four", "bento-grid", "asymmetrical-mosaic", "horizontal-rows", "alternating-left-right", "compact-category-strip", "scrollable-mobile-cards", "catalogue-rows", "staggered-cards", "one-large-full-width", "problem-selector", "comparison-table", "dark-panel"];
  const common = `<div class="form-grid">${field("Section ID", "id", section.id)}${field("Admin label", "label", section.label || section.title || section.type)}${field("Anchor ID", "anchorId", section.anchorId || "")}${field("Visible on website", "enabled", section.enabled, { type: "checkbox", help: "Master on/off switch for this section." })}${field("Show on desktop/laptop", "showDesktop", visibility.desktop !== false, { type: "checkbox", help: "Render this section for desktop visitors." })}${field("Show on mobile/smartphone", "showMobile", visibility.mobile !== false, { type: "checkbox", help: "Render this section for mobile visitors." })}${field("Show on AMP/lightweight view", "showAmp", visibility.amp !== false, { type: "checkbox", help: "Render this section for ?view=amp or ?amp=1." })}${field("Background theme", "theme", section.theme || "white", { type: "select", choices: ["white", "steel", "dark"] })}${field("Content width", "width", section.width || "standard", { type: "select", choices: widthChoices })}${field("Top spacing", "spacingTop", section.spacingTop || "standard", { type: "select", choices: spacingChoices })}${field("Bottom spacing", "spacingBottom", section.spacingBottom || "standard", { type: "select", choices: spacingChoices })}${field("Layout variant", "layoutVariant", section.layoutVariant || "", { type: "select", choices: layoutChoices })}${field("Desktop alignment", "desktopAlignment", section.desktopAlignment || "left", { type: "select", choices: alignmentChoices })}${field("Mobile alignment", "mobileAlignment", section.mobileAlignment || "left", { type: "select", choices: alignmentChoices })}${field("Background style", "backgroundStyle", section.backgroundStyle || "plain", { type: "select", choices: ["plain", "alternate", "dark", "image", "pattern"] })}${field("Background image path", "backgroundImage", section.backgroundImage || "")}${field("Background overlay", "backgroundOverlay", section.backgroundOverlay || "none", { type: "select", choices: ["none", "light", "medium", "dark"] })}${field("Border", "border", section.border || "none", { type: "select", choices: ["none", "top", "bottom", "both", "boxed"] })}${field("Divider", "divider", section.divider || "none", { type: "select", choices: ["none", "top-angle", "bottom-angle", "line"] })}${field("Animation", "animation", section.animation || "none", { type: "select", choices: ["none", "fade", "rise"] })}${field("Small label / eyebrow", "eyebrow", section.eyebrow || "")}${field("Heading", "title", section.title || "")}${field("Main text", "text", section.text || "", { type: "textarea" })}</div>`;
  const actionFields = [
    { name: "Label", label: "Button label" },
    { name: "Href", label: "Button link" },
    { name: "Style", label: "Style", type: "select", choices: ["primary", "secondary", "outline"] }
  ];
  const cardVisibilityField = {
    name: "Visibility",
    label: "Card visibility",
    type: "select",
    choices: [
      { value: "both", label: "Desktop and mobile" },
      { value: "desktop", label: "Desktop only" },
      { value: "mobile", label: "Mobile only" }
    ],
    defaultValue: "both"
  };
  const mobileCardFields = [
    { name: "MobileImage", label: "Mobile card image", type: "image", help: "Optional smaller mobile-only image. Recommended 640 x 480 px or 512 x 384 px." },
    { name: "MobileTitle", label: "Mobile card title" },
    { name: "MobileText", label: "Mobile one-line description", type: "textarea" }
  ];
  if (section.type === "hero") {
    return `${common}<div class="form-grid">${field("Show hero", "heroEnabled", section.heroEnabled !== false, { type: "checkbox" })}${field("Hero variant", "variant", section.variant || "split", { type: "select", choices: ["split", "image-left", "centered", "background-image", "dark-panel", "diagram", "floating-statistics", "hero-with-enquiry-form", "product-category", "minimal-internal", "overlapping-cards", "asymmetrical-editorial", "none"] })}${field("Hero height", "height", section.height || "large", { type: "select", choices: ["compact", "standard", "large", "fullscreen", "custom"] })}${field("Custom safe minimum height", "customMinHeight", section.customMinHeight || section.minHeight || "", { help: "Examples: 520px, 70vh, auto. Leave blank for the preset height." })}${field("Mobile minimum height", "mobileMinHeight", section.mobileMinHeight || "", { help: "Optional mobile override, such as 420px." })}${field("Text alignment", "textAlignment", section.textAlignment || "left", { type: "select", choices: ["left", "center", "right"] })}${field("Image position", "imagePosition", section.imagePosition || "right", { type: "select", choices: ["right", "left", "background", "none"] })}${field("Hide image on mobile", "hideImageOnMobile", section.hideImageOnMobile, { type: "checkbox" })}${field("Show buttons", "showButtons", section.showButtons !== false, { type: "checkbox" })}${field("Show statistics", "showStatistics", section.showStatistics !== false, { type: "checkbox" })}${field("Show trust points", "showTrustPoints", section.showTrustPoints, { type: "checkbox" })}${field("Show breadcrumbs", "showBreadcrumbs", section.showBreadcrumbs, { type: "checkbox" })}${field("Badge", "badge", section.badge || "")}${field("Image alt text", "imageAlt", section.imageAlt || "")}${field("Background color", "backgroundColor", section.backgroundColor || "")}${field("Overlay intensity", "overlayIntensity", section.overlayIntensity || "medium", { type: "select", choices: ["none", "light", "medium", "dark"] })}${field("Text color", "textColor", section.textColor || "")}${field("Vertical alignment", "verticalAlign", section.verticalAlign || "center", { type: "select", choices: ["top", "center", "bottom"] })}${field("Hero content width", "contentWidth", section.contentWidth || "standard", { type: "select", choices: ["narrow", "standard", "wide"] })}${field("Image fit", "imageFit", section.imageFit || "cover", { type: "select", choices: ["cover", "contain"] })}${field("Image focal position", "imageFocalPosition", section.imageFocalPosition || "center")}${field("Trust points", "trustPoints", (section.trustPoints || []).join("\n"), { type: "textarea", help: "One point per line." })}</div>${imageField("Hero image", "image", section.image || "", assets)}${imageField("Mobile hero image", "mobileImage", section.mobileImage || "", assets)}${repeatable("Buttons", "button", actionFields, section.buttons || [], assets)}${repeatable("Hero highlight boxes", "stat", [{ name: "Title", label: "Title" }, { name: "Text", label: "Small text" }], section.stats || [], assets)}`;
  }
  if (section.type === "pageHero") {
    return `${common}<div class="form-grid">${field("Hero variant", "variant", section.variant || "minimal-internal", { type: "select", choices: ["minimal-internal", "dark-panel", "centered", "background-image"] })}${field("Hero height", "height", section.height || "compact", { type: "select", choices: ["compact", "standard", "large", "custom"] })}${field("Custom safe minimum height", "customMinHeight", section.customMinHeight || section.minHeight || "", { help: "Examples: 360px, 45vh, auto. Leave blank for the default height." })}${field("Mobile minimum height", "mobileMinHeight", section.mobileMinHeight || "")}${field("Text alignment", "textAlignment", section.textAlignment || "left", { type: "select", choices: ["left", "center", "right"] })}${field("Show breadcrumbs", "showBreadcrumbs", section.showBreadcrumbs !== false, { type: "checkbox" })}</div>`;
  }
  if (section.type === "content") return common;
  if (section.type === "split") {
    return `${common}${imageField("Section image", "image", section.image || "", assets)}${field("Extra paragraphs", "paragraphs", (section.paragraphs || []).join("\n"), { type: "textarea", help: "One paragraph per line." })}${field("Bullets", "bullets", (section.bullets || []).join("\n"), { type: "textarea", help: "One bullet per line." })}`;
  }
  if (section.type === "cards") {
    return `${common}<div class="form-grid">${field("Default card variant", "cardVariant", section.cardVariant || "standard-image", { type: "select", choices: ["standard-image", "icon-card", "horizontal-card", "compact-category-card", "large-featured", "text-only", "numbered-process", "product-card", "technical-specification", "problem-and-solution", "testimonial-card", "project-card", "statistic-card", "download-resource", "contact-action"] })}${field("Default card size", "cardSize", section.cardSize || "standard", { type: "select", choices: ["small", "standard", "wide", "tall", "featured", "full-width"] })}</div>${repeatable("Top action buttons", "action", actionFields, section.actions || [], assets)}${repeatable("Cards", "card", [cardVisibilityField, { name: "Image", label: "Desktop/normal card image", type: "image", help: "Recommended 1200 x 750 px or 1000 x 625 px." }, { name: "Title", label: "Desktop/normal card title" }, { name: "Text", label: "Desktop/normal one-line description" }, { name: "Href", label: "Optional link" }, ...mobileCardFields], section.cards || [], assets)}`;
  }
  if (section.type === "trust") {
    return `${common}${field("Trust points", "items", (section.items || []).join("\n"), { type: "textarea", help: "One point per line." })}`;
  }
  if (section.type === "process") {
    return `${common}${repeatable("Top action buttons", "action", actionFields, section.actions || [], assets)}${repeatable("Process steps", "step", [cardVisibilityField, { name: "Image", label: "Desktop/normal step image", type: "image", help: "Recommended 1200 x 750 px or 1000 x 625 px." }, { name: "Title", label: "Desktop/normal step title" }, { name: "Text", label: "Desktop/normal one-line description" }, ...mobileCardFields], section.steps || [], assets)}`;
  }
  if (section.type === "projects") {
    return `${common}${repeatable("Top action buttons", "action", actionFields, section.actions || [], assets)}${repeatable("Projects", "project", [
      cardVisibilityField,
      { name: "Title", label: "Project title" },
      { name: "Industry", label: "Industry" },
      { name: "Requirement", label: "Requirement", type: "textarea" },
      { name: "Role", label: "Work supported", type: "textarea" },
      { name: "Challenge", label: "Key challenge", type: "textarea" },
      { name: "Outcome", label: "Result / outcome", type: "textarea" },
      { name: "Image", label: "Desktop/normal project image", type: "image", help: "Recommended 1200 x 750 px or 1000 x 625 px." },
      ...mobileCardFields
    ], section.items || [], assets)}`;
  }
  if (section.type === "articles") {
    return `${common}${field("Number of articles to show", "limit", section.limit || 3, { type: "number" })}${repeatable("Top action buttons", "action", actionFields, section.actions || [], assets)}`;
  }
  if (section.type === "contact") {
    return `${common}${field("Requirement type dropdown options", "requirementTypes", (section.requirementTypes || []).join("\n"), { type: "textarea", help: "One option per line." })}`;
  }
  if (section.type === "cta") {
    return `${common}${repeatable("Buttons", "button", actionFields, section.buttons || [], assets)}`;
  }
  return common;
}

function adminHome(req) {
  const data = siteData();
  const enquiries = readJson(ENQUIRIES_FILE, []);
  const pages = data.pages || [];
  const published = pages.filter(page => page.status === "published" && !page.archived);
  const hidden = pages.filter(page => page.status !== "published" || page.archived);
  const missingMetaTitle = pages.filter(page => !page.metaTitle).length;
  const missingMetaDescription = pages.filter(page => !page.metaDescription).length;
  const missingAlt = [];
  const oversized = assetFiles().filter(file => file.size > 600 * 1024);
  function scanAlt(value, label) {
    if (Array.isArray(value)) return value.forEach(item => scanAlt(item, label));
    if (!value || typeof value !== "object") return;
    if ((value.image || value.mainImage || value.logo) && !value.imageAlt && !value.altText) missingAlt.push(label);
    Object.values(value).forEach(nested => scanAlt(nested, label));
  }
  pages.forEach(page => scanAlt(page.sections, page.title));
  ["products", "services", "solutions", "projects", "brands"].forEach(key => (data[key] || []).forEach(item => scanAlt(item, collectionLabel(key))));
  const cards = [
    ["Published pages", published.length],
    ["Hidden/draft pages", hidden.length],
    ["Products", (data.products || []).length],
    ["Services", (data.services || []).length],
    ["Solutions", (data.solutions || []).length],
    ["Enquiries", enquiries.length]
  ].map(([label, value]) => `<div class="metric-card"><strong>${esc(value)}</strong><span>${esc(label)}</span></div>`).join("");
  const recent = enquiries.slice(0, 5).map(item => `<tr><td>${esc(item.name || "Unknown")}</td><td>${esc(item.phone || item.email || "")}</td><td>${esc(item.requirementType || item.message || "")}</td><td>${esc(item.status || "new")}</td></tr>`).join("");
  return adminLayout("Dashboard", `<section class="panel hero-panel-admin"><div class="split-admin-head"><div><h1>${esc(data.settings.siteName)}</h1><p>${esc(data.settings.adminNotice || "")}</p><p><strong>Active preset:</strong> ${esc(data.settings.design?.activePreset || "custom")}</p></div><div class="quick-actions"><a class="button primary" href="/admin/pages/home">Edit Homepage</a><a class="button" href="/admin/header">Header</a><a class="button" href="/admin/design">Colours</a><a class="button" href="/">View Website</a></div></div><div class="metric-grid">${cards}</div></section><section class="panel"><h2>Quick Tasks</h2><div class="admin-grid"><a class="admin-card" href="/admin/pages/new"><strong>Create a page</strong><span>Start from a safe page template.</span></a><a class="admin-card" href="/admin/assets"><strong>Upload image</strong><span>Use images inside sections, cards, products and heroes.</span></a><a class="admin-card" href="/admin/presets"><strong>Change preset</strong><span>Apply design only or load optional demo pages.</span></a><a class="admin-card" href="/admin/collections/products"><strong>Manage products</strong><span>Create reusable products for catalogue sections.</span></a><a class="admin-card" href="/admin/enquiries"><strong>Review enquiries</strong><span>Change status, add notes and export CSV.</span></a><a class="admin-card" href="/admin/preview"><strong>Preview sizes</strong><span>Open desktop, tablet or mobile previews.</span></a></div></section><section class="panel"><h2>Content Health</h2><div class="warning-grid"><div class="notice ${missingMetaTitle ? "danger-note" : ""}">Missing meta titles: ${missingMetaTitle}</div><div class="notice ${missingMetaDescription ? "danger-note" : ""}">Missing meta descriptions: ${missingMetaDescription}</div><div class="notice ${missingAlt.length ? "danger-note" : ""}">Images missing alt text: ${missingAlt.length}</div><div class="notice ${oversized.length ? "danger-note" : ""}">Images over 600 KB: ${oversized.length}</div></div></section><section class="panel"><h2>Recent Enquiries</h2><table><thead><tr><th>Name</th><th>Contact</th><th>Requirement</th><th>Status</th></tr></thead><tbody>${recent || `<tr><td colspan="4">No enquiries yet.</td></tr>`}</tbody></table></section>`, req);
}

function adminPages(req, notice = "") {
  const data = siteData();
  const rows = data.pages.map(page => `<tr><td><strong>${esc(page.title)}</strong><br><small>${esc(page.path)}</small></td><td><span class="status-badge">${esc(page.status || "published")}</span>${page.showInNavigation ? `<span class="status-badge">nav</span>` : ""}${page.indexable === false ? `<span class="status-badge">no-index</span>` : ""}</td><td>${esc(page.template || "blank")}</td><td>${(page.sections || []).length}</td><td class="tools"><a class="button" href="/admin/pages/${attr(page.slug)}">Edit</a><form method="post" action="/admin/pages/${attr(page.slug)}/duplicate"><button>Duplicate</button></form><form method="post" action="/admin/pages/${attr(page.slug)}/delete" onsubmit="return confirm('Archive/delete this page?')"><button class="danger">Delete</button></form></td></tr>`).join("");
  return adminLayout("Pages", `<section class="panel"><div class="split-admin-head"><div><h1>Page Manager</h1><p>Create, duplicate, archive, publish, hide and preview pages. Each page can still use the modular section builder.</p></div><a class="button primary" href="/admin/pages/new">Create Page</a></div>${notice ? `<div class="notice">${esc(notice)}</div>` : ""}<table><thead><tr><th>Page</th><th>Status</th><th>Template</th><th>Sections</th><th></th></tr></thead><tbody>${rows}</tbody></table></section>`, req);
}

function newPageForm(req, notice = "", error = "") {
  const templateOptions = PAGE_TEMPLATES.map(item => ({ label: item.label, value: item.id }));
  return adminLayout("Create Page", `<section class="panel"><p><a href="/admin/pages">← Pages</a></p><h1>Create Page</h1>${notice ? `<div class="notice">${esc(notice)}</div>` : ""}${error ? `<div class="notice danger-note">${esc(error)}</div>` : ""}<form method="post" action="/admin/pages/new" class="friendly-form"><div class="form-grid">${field("Page title", "title", "")}${field("URL path", "path", "", { help: "Example: /services or /industries/healthcare" })}${field("Template", "template", "blank-modular", { type: "select", choices: templateOptions })}${field("Publish immediately", "published", false, { type: "checkbox" })}${field("Show in navigation", "showInNavigation", false, { type: "checkbox" })}${field("Meta title", "metaTitle", "")}${field("Meta description", "metaDescription", "", { type: "textarea" })}</div><button class="button primary">Create Page</button></form></section>`, req);
}

function sectionDefault(type) {
  const id = `${type}-${Date.now()}`;
  const base = { id, type, enabled: true, visibility: { desktop: true, mobile: true, amp: true }, theme: "white", eyebrow: "New Section", title: "New Editable Section", text: "Edit this section from admin." };
  if (type === "hero") return { ...base, image: "/assets/images/workshop-cnc.jpg", buttons: [{ label: "Contact", href: "/contact", style: "primary" }], stats: [] };
  if (type === "pageHero") return { ...base, theme: undefined };
  if (type === "split") return { ...base, image: "/assets/images/cad-engineering-review.jpg", bullets: [] };
  if (type === "cards") return { ...base, cards: [{ title: "Editable Card", text: "Replace this card or delete it.", image: "/assets/images/tooling-inspection.jpg" }] };
  if (type === "process") return { ...base, steps: [{ title: "Step One", text: "Describe this step.", image: "/assets/images/cad-engineering-review.jpg" }] };
  if (type === "projects") return { ...base, items: [{ title: "Project title", industry: "Industry", requirement: "Requirement", role: "Work supported", outcome: "Result", image: "/assets/images/injection-mold-tooling.jpg" }] };
  if (type === "trust") return { ...base, theme: "dark", items: ["Editable trust point"] };
  if (type === "articles") return { ...base, limit: 3 };
  if (type === "contact") return { ...base, requirementTypes: ["Die / Press Tool", "Mold", "Fixture / Jig / Gauge"] };
  if (type === "cta") return { ...base, buttons: [{ label: "Contact Us", href: "/contact", style: "primary" }] };
  return base;
}

function duplicateSection(section) {
  const copy = deepClone(section);
  const baseId = copy.id || copy.type || "section";
  copy.id = `${baseId}-copy-${Date.now()}`;
  copy.title = `${copy.title || copy.type || "Section"} Copy`;
  return copy;
}

function pageEditor(req, slug, notice = "") {
  const data = siteData();
  const page = data.pages.find(item => item.slug === slug);
  if (!page) return adminLayout("Not Found", "<section class=\"panel\"><h1>Page not found</h1></section>", req);
  const assets = assetFiles();
  const sections = page.sections.map((section, index) => `<details class="section-editor" open><summary><strong>${esc(section.title || section.type)}</strong><span>${esc(section.type)} / ${section.enabled ? "Visible" : "Hidden"}</span></summary><div class="section-toolbar"><form method="post" action="/admin/pages/${attr(slug)}/sections/move"><input type="hidden" name="index" value="${index}"><button name="dir" value="up">Move Up</button><button name="dir" value="down">Move Down</button></form><form method="post" action="/admin/pages/${attr(slug)}/sections/duplicate"><input type="hidden" name="index" value="${index}"><button>Duplicate Section</button></form><form method="post" action="/admin/pages/${attr(slug)}/sections/delete" onsubmit="return confirm('Delete this section?')"><input type="hidden" name="index" value="${index}"><button class="danger">Delete Section</button></form></div><form method="post" action="/admin/pages/${attr(slug)}/sections/friendly-save" class="friendly-form"><input type="hidden" name="index" value="${index}"><input type="hidden" name="type" value="${attr(section.type)}">${sectionFriendlyFields(section, assets)}<button class="button primary">Save This Section</button></form><form class="upload-box" method="post" action="/admin/pages/${attr(slug)}/sections/image" enctype="multipart/form-data"><input type="hidden" name="index" value="${index}"><label>Upload and replace this section's main image<input type="file" name="image" accept="image/*"></label><div class="row"><button>Upload / Replace Image</button><button name="deleteImage" value="1" class="danger">Delete Main Image Field</button></div></form><details class="advanced-json"><summary>Advanced JSON for this section</summary><form method="post" action="/admin/pages/${attr(slug)}/sections/save"><input type="hidden" name="index" value="${index}"><textarea name="json" class="json-editor" spellcheck="false">${jsonText(section)}</textarea><button class="button">Save Section JSON</button></form></details></details>`).join("");
  const templateOptions = PAGE_TEMPLATES.map(item => ({ label: item.label, value: item.id }));
  const statusOptions = ["published", "draft", "archived"];
  const header = page.headerOverrides || {};
  const footerOverrides = page.footerOverrides || {};
  const body = `<section class="panel"><p><a href="/admin/pages">← Pages</a> · <a href="${attr(page.path)}">View this page</a> · <a href="/admin/preview?path=${attr(encodeURIComponent(page.path))}">Preview sizes</a></p><h1>Edit Page: ${esc(page.title)}</h1>${notice ? `<div class="notice">${esc(notice)}</div>` : ""}<form method="post" action="/admin/pages/${attr(slug)}/meta" class="stack"><div class="form-grid">${field("Page title", "title", page.title)}${field("Navigation label", "navLabel", page.navLabel || page.title)}${field("Page URL path", "path", page.path)}${field("Status", "status", page.status || "published", { type: "select", choices: statusOptions })}${field("Show in navigation", "showInNavigation", page.showInNavigation, { type: "checkbox" })}${field("Navigation order", "navigationOrder", page.navigationOrder || 0, { type: "number" })}${field("Parent navigation path", "parentNav", page.parentNav || "")}${field("Page template", "template", page.template || "blank-modular", { type: "select", choices: templateOptions })}${field("Meta title", "metaTitle", page.metaTitle || "")}${field("Meta description", "metaDescription", page.metaDescription || "", { type: "textarea" })}${field("Canonical URL", "canonicalUrl", page.canonicalUrl || "")}${field("Allow indexing", "indexable", page.indexable !== false, { type: "checkbox" })}${field("Allow follow", "follow", page.follow !== false, { type: "checkbox" })}${imageField("Social sharing image", "socialImage", page.socialImage || "", assets)}${field("Structured data type", "structuredDataType", page.structuredDataType || "WebPage")}</div><div class="subpanel"><h2>Header Overrides</h2><div class="form-grid">${field("Use global header settings", "headerUseGlobal", header.useGlobal !== false, { type: "checkbox" })}${field("Hide top bar on this page", "headerHideTopBar", header.hideTopBar, { type: "checkbox" })}${field("Hide main header on this page", "headerHideMainHeader", header.hideMainHeader, { type: "checkbox" })}${field("Force solid header", "headerForceSolid", header.forceSolid, { type: "checkbox" })}${field("Force transparent header", "headerForceTransparent", header.forceTransparent, { type: "checkbox" })}${field("Header height", "headerHeight", header.height || "global", { type: "select", choices: ["global", "compact", "standard", "tall"] })}</div></div><div class="subpanel"><h2>Footer Override</h2>${field("Hide footer on this page", "hideFooter", footerOverrides.hideFooter, { type: "checkbox" })}</div><button class="button primary">Save Page Details</button></form></section><section class="panel"><h2>Add Section</h2><p>Add a new section, then edit it with friendly fields below.</p><form method="post" action="/admin/pages/${attr(slug)}/sections/add" class="inline"><select name="type">${SECTION_TYPES.map(type => `<option>${type}</option>`).join("")}</select><button class="button primary">Add Section</button></form></section><section class="panel"><h2>Sections</h2>${sections}</section>`;
  return adminLayout(`Edit ${page.title}`, body, req);
}

function adminSettings(req, notice = "") {
  const data = siteData();
  const settings = data.settings;
  const assets = assetFiles();
  const colorLabels = {
    navy950: { label: "Hero/footer dark background", help: "Large dark hero sections, dark bands, and footer background." },
    navy900: { label: "Logo mark and dark panels", help: "Fallback logo square and dark contact panels." },
    navy800: { label: "CTA band background", help: "Large call-to-action banner background." },
    navy700: { label: "Links and active menu", help: "Text links, active navigation, and outline button text." },
    steel700: { label: "Main paragraph text", help: "Most body copy and secondary descriptions." },
    steel500: { label: "Muted/helper text", help: "Small supporting labels and metadata." },
    steel300: { label: "Form input border", help: "Borders around form inputs and select fields." },
    steel200: { label: "Card/section border", help: "Card borders, section dividers, and header border." },
    steel100: { label: "Light grey section background", help: "Alternate light section background." },
    paper: { label: "Page outside background", help: "Main page canvas behind white sections." },
    white: { label: "Cards and content background", help: "White cards, forms, and content panels." },
    accent: { label: "Primary buttons/highlights", help: "Main orange button, highlights, and small accent marks." },
    accentDark: { label: "Button hover/accent dark", help: "Button hover state and stronger accent color." },
    teal: { label: "Tags and small labels", help: "Project tags and small highlight chips." }
  };
  const navRows = settings.header.nav || [];
  const footerRows = (settings.footer.columns || []).map(column => ({
    title: column.title,
    links: (column.links || []).map(link => `${link.label}|${link.href}`).join("\n")
  }));
  const body = `<section class="panel"><h1>Brand, Header, Colors & Footer</h1>${notice ? `<div class="notice">${esc(notice)}</div>` : ""}<p>Use this page for global website parts that appear across pages.</p><form method="post" action="/admin/settings/friendly" class="friendly-form"><div class="admin-tabs">
    <a href="#brand">Brand</a><a href="#header">Header</a><a href="#colors">Colors</a><a href="#seo">SEO & Tracking</a><a href="#contact">Contact</a><a href="#footer">Footer</a>
  </div>
  <section id="brand" class="subpanel"><h2>Brand & Logo</h2><p>Recommended logo: transparent SVG or PNG, around 600 x 180 px for a wide logo. The system does not resize uploaded logo dimensions; use "Logo display height" to control how large it appears in the header.</p><div class="form-grid">${field("Company name", "siteName", settings.siteName)}${field("Website URL", "siteUrl", settings.siteUrl || PUBLIC_BASE_URL, { help: "Used for structured data and future deployment notes." })}${field("Descriptor under logo", "descriptor", settings.descriptor)}${field("Fallback logo mark letter", "logoMark", settings.logoMark, { help: "Used only when no logo image is selected." })}${field("Logo display height", "logoDisplayHeight", settings.logoDisplayHeight || "54px", { help: "Examples: 54px, 72px, 6rem, auto. No dimension limit is applied to the uploaded file." })}${field("Hide text beside logo image", "logoHideText", settings.logoHideText, { type: "checkbox", help: "Useful when your logo already includes the company name." })}${field("Admin dashboard notice", "adminNotice", settings.adminNotice || "", { type: "textarea" })}</div>${imageField("Logo image", "logoImage", settings.logoImage || "", assets, "Upload the logo in Images, then choose it here. Clear the path to return to the letter logo.")}${imageField("Favicon image", "faviconImage", settings.faviconImage || "", assets, "Upload a 512 x 512 PNG/SVG/WebP or ICO in Images, then choose it here.")}</section>
  <section id="header" class="subpanel"><h2>Header</h2><div class="form-grid">${field("Sticky header", "headerSticky", settings.header.sticky, { type: "checkbox" })}${field("CTA label", "headerCtaLabel", settings.header.cta?.label || "")}${field("CTA link", "headerCtaHref", settings.header.cta?.href || "")}${field("Header background color", "headerBackgroundColor", settings.header.backgroundColor || "#FFFFFF", { type: "color", help: "Header and mobile menu background." })}${field("Header text/link color", "headerLinkColor", settings.header.linkColor || "#063047", { type: "color", help: "Logo text, menu links, and mobile menu icon." })}${field("Header active/hover color", "headerActiveColor", settings.header.activeColor || "#0E7B60", { type: "color", help: "Active menu item and link hover color." })}${field("Header border color", "headerBorderColor", settings.header.borderColor || "#DCEBEC", { type: "color", help: "Bottom border below the header and mobile menu lines." })}</div>${repeatable("Navigation links", "nav", [{ name: "Label", label: "Menu label" }, { name: "Href", label: "Menu link" }], navRows)}</section>
  <section id="colors" class="subpanel"><h2>Colors</h2><p>These names describe where each color is used on the public website.</p><div class="color-grid">${Object.entries(colorLabels).map(([key, item]) => field(item.label, `color_${key}`, settings.colors?.[key] || "#000000", { type: "color", help: item.help })).join("")}</div></section>
  <section id="seo" class="subpanel"><h2>SEO & Tracking</h2><p>Use these when you are ready to connect Google Search Console and Google Analytics.</p><div class="form-grid">${field("Google Search Console verification content", "googleSiteVerification", settings.googleSiteVerification || "", { help: "Choose the HTML tag method in Search Console, then paste only the content value here." })}${field("Google Analytics / Google tag ID", "googleTagId", settings.googleTagId || "", { help: "Example: G-XXXXXXXXXX. Leave blank until GA4 is ready." })}</div></section>
  <section id="contact" class="subpanel"><h2>Contact Details</h2><div class="form-grid">${field("Phone", "contactPhone", settings.contact.phone)}${field("WhatsApp", "contactWhatsapp", settings.contact.whatsapp)}${field("Email", "contactEmail", settings.contact.email, { type: "email" })}${field("Google Maps URL", "contactMapUrl", settings.contact.mapUrl || "")}${field("Address", "contactAddress", settings.contact.address, { type: "textarea" })}${field("Form intro text", "contactFormIntro", settings.contact.formIntro, { type: "textarea" })}</div></section>
  <section id="footer" class="subpanel"><h2>Footer</h2><div class="form-grid">${field("Footer overview", "footerOverview", settings.footer.overview, { type: "textarea" })}${field("Copyright", "footerCopyright", settings.footer.copyright)}</div>${repeatable("Footer columns", "footerColumn", [{ name: "Title", label: "Column title" }, { name: "Links", label: "Links: one Label|URL per line", type: "textarea" }], footerRows)}</section>
  <button class="button primary sticky-save">Save Global Settings</button></form><details class="advanced-json"><summary>Advanced JSON fallback</summary><form method="post" action="/admin/settings"><textarea name="json" class="json-editor tall" spellcheck="false">${jsonText(settings)}</textarea><button class="button">Save Settings JSON</button></form></details></section>`;
  return adminLayout("Settings", body, req);
}

function adminDesign(req, notice = "") {
  const data = siteData();
  const design = data.settings.design || {};
  const colors = design.colors || {};
  const typography = design.typography || {};
  const shape = design.shape || {};
  const spacing = design.spacing || {};
  const buttons = design.buttons || {};
  const colorFields = [
    ["Primary colour", "primary"],
    ["Primary dark colour", "primaryDark"],
    ["Secondary colour", "secondary"],
    ["Accent colour", "accent"],
    ["Main dark colour", "mainDark"],
    ["Body text colour", "bodyText"],
    ["Muted text colour", "mutedText"],
    ["Page background", "pageBackground"],
    ["Alternate section background", "alternateBackground"],
    ["Card background", "cardBackground"],
    ["Border colour", "borderColor"],
    ["Header background", "headerBackground"],
    ["Footer background", "footerBackground"],
    ["Success colour", "success"],
    ["Warning colour", "warning"]
  ];
  const body = `<section class="panel"><h1>Global Design</h1>${notice ? `<div class="notice">${esc(notice)}</div>` : ""}<p>Use controlled design tokens so client sites can look different while staying responsive.</p><form method="post" action="/admin/design" class="friendly-form"><div class="admin-tabs"><a href="#design-colors">Colours</a><a href="#design-type">Typography</a><a href="#design-shape">Shape</a><a href="#design-spacing">Spacing</a><a href="#design-buttons">Buttons</a></div><section id="design-colors" class="subpanel"><h2>Colours</h2><div class="color-grid">${colorFields.map(([label, key]) => field(label, `color_${key}`, colors[key] || "#000000", { type: "color" })).join("")}</div></section><section id="design-type" class="subpanel"><h2>Typography</h2><div class="form-grid">${field("Heading font family", "headingFont", typography.headingFont || "")}${field("Body font family", "bodyFont", typography.bodyFont || "")}${field("Heading weight", "headingWeight", typography.headingWeight || "800")}${field("Body weight", "bodyWeight", typography.bodyWeight || "400")}${field("Base font size", "baseSize", typography.baseSize || "16px")}${field("Heading scale", "headingScale", typography.headingScale || "standard", { type: "select", choices: ["compact", "standard", "strong", "calm", "editorial"] })}${field("Line-height density", "lineHeight", typography.lineHeight || "standard", { type: "select", choices: ["dense", "standard", "airy"] })}${field("Letter spacing style", "letterSpacing", typography.letterSpacing || "normal", { type: "select", choices: ["normal", "wide-labels"] })}${field("Optional Google font import URL", "googleFont", typography.googleFont || "", { help: "Leave blank unless a single selected Google font is required." })}</div></section><section id="design-shape" class="subpanel"><h2>Shape</h2><div class="form-grid">${field("Global corner style", "cornerStyle", shape.cornerStyle || "slightly-rounded", { type: "select", choices: ["square", "slightly-rounded", "rounded", "soft-pill-heavy"] })}${field("Card radius", "cardRadius", shape.cardRadius || "8px")}${field("Button radius", "buttonRadius", shape.buttonRadius || "6px")}${field("Input radius", "inputRadius", shape.inputRadius || "6px")}${field("Image radius", "imageRadius", shape.imageRadius || "8px")}</div></section><section id="design-spacing" class="subpanel"><h2>Spacing</h2><div class="form-grid">${field("Spacing preset", "spacingPreset", spacing.preset || "standard", { type: "select", choices: ["compact", "standard", "spacious"] })}${field("Default section padding", "sectionPadding", spacing.sectionPadding || "78px")}${field("Default container width", "containerWidth", spacing.containerWidth || "1180px")}${field("Narrow content width", "narrowWidth", spacing.narrowWidth || "850px")}${field("Wide content width", "wideWidth", spacing.wideWidth || "1320px")}</div></section><section id="design-buttons" class="subpanel"><h2>Buttons</h2><div class="form-grid">${field("Global button style", "buttonStyle", buttons.style || "solid", { type: "select", choices: ["solid", "outline", "soft", "square", "rounded", "pill"] })}${field("Button size", "buttonSize", buttons.size || "standard", { type: "select", choices: ["compact", "standard", "large"] })}</div></section><button class="button primary sticky-save">Save Global Design</button></form></section>`;
  return adminLayout("Global Design", body, req);
}

function designFromFriendly(existing, params) {
  const design = schemaClone(existing || {});
  design.colors = design.colors || {};
  ["primary", "primaryDark", "secondary", "accent", "mainDark", "bodyText", "mutedText", "pageBackground", "alternateBackground", "cardBackground", "borderColor", "headerBackground", "footerBackground", "success", "warning"].forEach(key => {
    design.colors[key] = firstValue(params, `color_${key}`, design.colors[key] || "#000000");
  });
  design.typography = {
    headingFont: firstValue(params, "headingFont", design.typography?.headingFont || ""),
    bodyFont: firstValue(params, "bodyFont", design.typography?.bodyFont || ""),
    headingWeight: firstValue(params, "headingWeight", design.typography?.headingWeight || "800"),
    bodyWeight: firstValue(params, "bodyWeight", design.typography?.bodyWeight || "400"),
    baseSize: firstValue(params, "baseSize", design.typography?.baseSize || "16px"),
    headingScale: firstValue(params, "headingScale", design.typography?.headingScale || "standard"),
    lineHeight: firstValue(params, "lineHeight", design.typography?.lineHeight || "standard"),
    letterSpacing: firstValue(params, "letterSpacing", design.typography?.letterSpacing || "normal"),
    googleFont: firstValue(params, "googleFont", design.typography?.googleFont || "")
  };
  design.shape = {
    cornerStyle: firstValue(params, "cornerStyle", design.shape?.cornerStyle || "slightly-rounded"),
    cardRadius: firstValue(params, "cardRadius", design.shape?.cardRadius || "8px"),
    buttonRadius: firstValue(params, "buttonRadius", design.shape?.buttonRadius || "6px"),
    inputRadius: firstValue(params, "inputRadius", design.shape?.inputRadius || "6px"),
    imageRadius: firstValue(params, "imageRadius", design.shape?.imageRadius || "8px")
  };
  design.spacing = {
    preset: firstValue(params, "spacingPreset", design.spacing?.preset || "standard"),
    sectionPadding: firstValue(params, "sectionPadding", design.spacing?.sectionPadding || "78px"),
    containerWidth: firstValue(params, "containerWidth", design.spacing?.containerWidth || "1180px"),
    narrowWidth: firstValue(params, "narrowWidth", design.spacing?.narrowWidth || "850px"),
    wideWidth: firstValue(params, "wideWidth", design.spacing?.wideWidth || "1320px")
  };
  design.buttons = {
    style: firstValue(params, "buttonStyle", design.buttons?.style || "solid"),
    size: firstValue(params, "buttonSize", design.buttons?.size || "standard")
  };
  return design;
}

function adminHeader(req, notice = "") {
  const data = siteData();
  const settings = data.settings;
  const top = settings.header.topBar || {};
  const main = settings.header.main || {};
  const navRows = settings.header.nav || [];
  const body = `<section class="panel"><h1>Header</h1>${notice ? `<div class="notice">${esc(notice)}</div>` : ""}<p>Top bar and main header can be controlled independently.</p><form method="post" action="/admin/header" class="friendly-form"><section class="subpanel"><h2>Top Header Bar</h2><div class="form-grid">${field("Enable top bar", "topEnabled", top.enabled, { type: "checkbox" })}${field("Top bar height", "topHeight", top.height || "compact", { type: "select", choices: ["compact", "standard", "large", "custom"] })}${field("Custom safe height", "topCustomHeight", top.customHeight || "")}${field("Background colour", "topBackgroundColor", top.backgroundColor || "#071927", { type: "color" })}${field("Text colour", "topTextColor", top.textColor || "#ffffff", { type: "color" })}${field("Show phone", "topShowPhone", top.showPhone, { type: "checkbox" })}${field("Show email", "topShowEmail", top.showEmail, { type: "checkbox" })}${field("Show address", "topShowAddress", top.showAddress, { type: "checkbox" })}${field("Show business hours", "topShowBusinessHours", top.showBusinessHours, { type: "checkbox" })}${field("Show social links", "topShowSocialLinks", top.showSocialLinks, { type: "checkbox" })}${field("Show announcement", "topShowAnnouncement", top.showAnnouncement, { type: "checkbox" })}${field("Announcement text", "topAnnouncementText", top.announcementText || "")}${field("Announcement link", "topAnnouncementLink", top.announcementLink || "")}${field("Alignment", "topAlignment", top.alignment || "split", { type: "select", choices: ["left", "centered", "split"] })}</div></section><section class="subpanel"><h2>Main Header</h2><div class="form-grid">${field("Enable main header", "mainEnabled", main.enabled !== false, { type: "checkbox" })}${field("Sticky header", "mainSticky", main.sticky, { type: "checkbox" })}${field("Header variant", "mainVariant", main.variant || "solid", { type: "select", choices: ["solid", "transparent", "semi-transparent"] })}${field("Header layout", "mainLayout", main.layout || "logo-left-menu-right", { type: "select", choices: ["logo-left-menu-right", "logo-left-centered-menu-cta-right", "centered-logo", "contact-heavy-industrial", "compact"] })}${field("Header height", "mainHeight", main.height || "standard", { type: "select", choices: ["compact", "standard", "tall", "custom"] })}${field("Custom safe height", "mainCustomHeight", main.customHeight || "")}${field("Logo height", "mainLogoHeight", main.logoHeight || settings.logoDisplayHeight || "54px")}${field("Show company name beside logo", "mainShowCompanyName", main.showCompanyName !== false, { type: "checkbox" })}${field("Show descriptor", "mainShowDescriptor", main.showDescriptor !== false, { type: "checkbox" })}${field("Menu spacing", "mainMenuSpacing", main.menuSpacing || "standard", { type: "select", choices: ["compact", "standard", "wide"] })}${field("Navigation font size", "mainNavFontSize", main.navFontSize || "standard", { type: "select", choices: ["compact", "standard", "large"] })}${field("Show header CTA", "mainShowCta", main.showCta !== false, { type: "checkbox" })}${field("CTA label", "mainCtaLabel", main.ctaLabel || "")}${field("CTA link", "mainCtaHref", main.ctaHref || "")}${field("CTA style", "mainCtaStyle", main.ctaStyle || "primary", { type: "select", choices: ["primary", "secondary", "outline", "soft"] })}${field("Show phone button", "mainShowPhone", main.showPhone, { type: "checkbox" })}${field("Show WhatsApp button", "mainShowWhatsapp", main.showWhatsapp, { type: "checkbox" })}${field("Mobile menu style", "mainMobileMenuStyle", main.mobileMenuStyle || "dropdown", { type: "select", choices: ["dropdown", "drawer", "fullscreen"] })}${field("Header background", "mainBackgroundColor", main.backgroundColor || "#ffffff", { type: "color" })}${field("Header link colour", "mainLinkColor", main.linkColor || "#063047", { type: "color" })}${field("Header active colour", "mainActiveColor", main.activeColor || "#0E7B60", { type: "color" })}${field("Header border colour", "mainBorderColor", main.borderColor || "#DCEBEC", { type: "color" })}${field("Transparent text colour", "mainTransparentTextColor", main.transparentTextColor || "#ffffff", { type: "color" })}</div>${repeatable("Navigation links", "nav", [{ name: "Label", label: "Menu label" }, { name: "Href", label: "Menu link" }, { name: "Children", label: "Dropdown children: one Label|URL per line", type: "textarea" }], navRows.map(item => ({ ...item, children: (item.children || []).map(child => `${child.label}|${child.href}`).join("\n") })))}</section><button class="button primary sticky-save">Save Header</button></form></section>`;
  return adminLayout("Header", body, req);
}

function headerFromFriendly(existing, params) {
  const header = schemaClone(existing || {});
  header.topBar = {
    enabled: params.get("topEnabled") === "on",
    height: firstValue(params, "topHeight", "compact"),
    customHeight: firstValue(params, "topCustomHeight", ""),
    backgroundColor: firstValue(params, "topBackgroundColor", "#071927"),
    textColor: firstValue(params, "topTextColor", "#ffffff"),
    showPhone: params.get("topShowPhone") === "on",
    showEmail: params.get("topShowEmail") === "on",
    showAddress: params.get("topShowAddress") === "on",
    showBusinessHours: params.get("topShowBusinessHours") === "on",
    showSocialLinks: params.get("topShowSocialLinks") === "on",
    showAnnouncement: params.get("topShowAnnouncement") === "on",
    announcementText: firstValue(params, "topAnnouncementText", ""),
    announcementLink: firstValue(params, "topAnnouncementLink", ""),
    alignment: firstValue(params, "topAlignment", "split")
  };
  header.main = {
    enabled: params.get("mainEnabled") === "on",
    sticky: params.get("mainSticky") === "on",
    variant: firstValue(params, "mainVariant", "solid"),
    layout: firstValue(params, "mainLayout", "logo-left-menu-right"),
    height: firstValue(params, "mainHeight", "standard"),
    customHeight: firstValue(params, "mainCustomHeight", ""),
    logoHeight: firstValue(params, "mainLogoHeight", "54px"),
    showCompanyName: params.get("mainShowCompanyName") === "on",
    showDescriptor: params.get("mainShowDescriptor") === "on",
    menuSpacing: firstValue(params, "mainMenuSpacing", "standard"),
    navFontSize: firstValue(params, "mainNavFontSize", "standard"),
    showCta: params.get("mainShowCta") === "on",
    ctaLabel: firstValue(params, "mainCtaLabel", ""),
    ctaHref: firstValue(params, "mainCtaHref", ""),
    ctaStyle: firstValue(params, "mainCtaStyle", "primary"),
    showPhone: params.get("mainShowPhone") === "on",
    showWhatsapp: params.get("mainShowWhatsapp") === "on",
    mobileMenuStyle: firstValue(params, "mainMobileMenuStyle", "dropdown"),
    backgroundColor: firstValue(params, "mainBackgroundColor", "#ffffff"),
    linkColor: firstValue(params, "mainLinkColor", "#063047"),
    activeColor: firstValue(params, "mainActiveColor", "#0E7B60"),
    borderColor: firstValue(params, "mainBorderColor", "#DCEBEC"),
    transparentTextColor: firstValue(params, "mainTransparentTextColor", "#ffffff")
  };
  header.nav = rowsFromParams(params, "nav", ["Label", "Href", "Children"]).map(item => ({ label: item.label, href: item.href, children: linksFromLines(item.children) }));
  header.sticky = header.main.sticky;
  header.backgroundColor = header.main.backgroundColor;
  header.linkColor = header.main.linkColor;
  header.activeColor = header.main.activeColor;
  header.borderColor = header.main.borderColor;
  header.cta = { label: header.main.ctaLabel, href: header.main.ctaHref };
  return header;
}

function adminFooter(req, notice = "") {
  const data = siteData();
  const footerSettings = data.settings.footer || {};
  const footerRows = (footerSettings.columns || []).map(column => ({ title: column.title, links: (column.links || []).map(link => `${link.label}|${link.href}`).join("\n") }));
  const legalRows = (footerSettings.legalLinks || []).map(link => ({ label: link.label, href: link.href }));
  const body = `<section class="panel"><h1>Footer</h1>${notice ? `<div class="notice">${esc(notice)}</div>` : ""}<form method="post" action="/admin/footer" class="friendly-form"><div class="form-grid">${field("Enable footer", "footerEnabled", footerSettings.enabled !== false, { type: "checkbox" })}${field("Footer layout", "footerLayout", footerSettings.layout || "three-column", { type: "select", choices: ["compact", "three-column", "four-column", "contact-heavy", "minimal-landing"] })}${field("Footer background", "footerBackgroundColor", footerSettings.backgroundColor || "#06141f", { type: "color" })}${field("Footer text colour", "footerTextColor", footerSettings.textColor || "#b9cbd0", { type: "color" })}${field("Company summary", "footerOverview", footerSettings.overview || "", { type: "textarea" })}${field("Show contact information", "footerShowContact", footerSettings.showContact !== false, { type: "checkbox" })}${field("Show social links", "footerShowSocialLinks", footerSettings.showSocialLinks, { type: "checkbox" })}${field("Show map button", "footerShowMapButton", footerSettings.showMapButton, { type: "checkbox" })}${field("Show logo/name", "footerShowLogo", footerSettings.showLogo !== false, { type: "checkbox" })}${field("Show newsletter form", "footerShowNewsletter", footerSettings.showNewsletter, { type: "checkbox" })}${field("Copyright", "footerCopyright", footerSettings.copyright || "")}${field("Footer spacing", "footerSpacing", footerSettings.spacing || "standard", { type: "select", choices: ["compact", "standard", "large"] })}${field("Footer height", "footerHeight", footerSettings.height || "standard", { type: "select", choices: ["compact", "standard", "large"] })}</div>${repeatable("Footer columns", "footerColumn", [{ name: "Title", label: "Column title" }, { name: "Links", label: "Links: one Label|URL per line", type: "textarea" }], footerRows)}${repeatable("Legal links", "legal", [{ name: "Label", label: "Label" }, { name: "Href", label: "Link" }], legalRows)}<button class="button primary sticky-save">Save Footer</button></form></section>`;
  return adminLayout("Footer", body, req);
}

function footerFromFriendly(existing, params) {
  return {
    ...schemaClone(existing || {}),
    enabled: params.get("footerEnabled") === "on",
    layout: firstValue(params, "footerLayout", "three-column"),
    backgroundColor: firstValue(params, "footerBackgroundColor", "#06141f"),
    textColor: firstValue(params, "footerTextColor", "#b9cbd0"),
    overview: firstValue(params, "footerOverview", ""),
    showContact: params.get("footerShowContact") === "on",
    showSocialLinks: params.get("footerShowSocialLinks") === "on",
    showMapButton: params.get("footerShowMapButton") === "on",
    showLogo: params.get("footerShowLogo") === "on",
    showNewsletter: params.get("footerShowNewsletter") === "on",
    copyright: firstValue(params, "footerCopyright", ""),
    spacing: firstValue(params, "footerSpacing", "standard"),
    height: firstValue(params, "footerHeight", "standard"),
    columns: rowsFromParams(params, "footerColumn", ["Title", "Links"]).map(column => ({ title: column.title, links: linksFromLines(column.links) })),
    legalLinks: rowsFromParams(params, "legal", ["Label", "Href"]).map(link => ({ label: link.label, href: link.href }))
  };
}


function adminArticles(req, notice = "") {
  const data = siteData();
  const articleRows = (data.articles || []).map(article => ({
    title: article.title,
    slug: article.slug,
    category: article.category,
    excerpt: article.excerpt,
    body: (article.body || []).join("\n")
  }));
  const body = `<section class="panel"><h1>Articles</h1>${notice ? `<div class="notice">${esc(notice)}</div>` : ""}<p>Add, remove, and rewrite articles. Body uses one paragraph per line.</p><form method="post" action="/admin/articles/friendly" class="friendly-form">${repeatable("Articles", "article", [
    { name: "Title", label: "Article title" },
    { name: "Slug", label: "URL slug" },
    { name: "Category", label: "Category" },
    { name: "Excerpt", label: "Short excerpt", type: "textarea" },
    { name: "Body", label: "Article body: one paragraph per line", type: "textarea" }
  ], articleRows)}<button class="button primary">Save Articles</button></form><details class="advanced-json"><summary>Advanced JSON fallback</summary><form method="post" action="/admin/articles"><textarea name="json" class="json-editor tall" spellcheck="false">${jsonText(data.articles || [])}</textarea><button class="button">Save Articles JSON</button></form></details></section>`;
  return adminLayout("Articles", body, req);
}

function adminAssets(req, notice = "") {
  const files = assetFiles();
  const cards = files.map(file => `<div class="asset-card"><img src="${attr(file.path)}" alt=""><code>${esc(file.path)}</code><small>${Math.round(file.size / 1024)} KB</small>${file.uploaded ? `<form method="post" action="/admin/assets/delete" onsubmit="return confirm('Delete uploaded image?')"><input type="hidden" name="path" value="${attr(file.path)}"><button class="danger">Delete</button></form>` : "<small>Bundled asset</small>"}</div>`).join("");
  const body = `<section class="panel"><h1>Images</h1>${notice ? `<div class="notice">${esc(notice)}</div>` : ""}<form method="post" action="/admin/assets/upload" enctype="multipart/form-data" class="upload-box"><label>Upload new image or favicon</label><input type="file" name="image" accept="image/*,.ico" required><button class="button primary">Upload Image</button></form><p>Upload images here, then choose them from image pickers inside page sections, hero blocks, project rows, logo, and favicon settings. Uploaded images can be deleted from this library.</p><div class="asset-grid">${cards}</div></section>`;
  return adminLayout("Images", body, req);
}

function adminSeo(req, notice = "") {
  const data = siteData();
  const seo = data.settings.seo || {};
  const profiles = (seo.socialProfiles || []).map(href => ({ href }));
  const body = `<section class="panel"><h1>SEO & Tracking</h1>${notice ? `<div class="notice">${esc(notice)}</div>` : ""}<form method="post" action="/admin/seo" class="friendly-form"><div class="form-grid">${field("Site URL", "siteUrl", seo.siteUrl || data.settings.siteUrl || PUBLIC_BASE_URL)}${imageField("Default social sharing image", "defaultSocialImage", seo.defaultSocialImage || "", assetFiles())}${field("Organisation name", "organizationName", seo.organizationName || data.settings.siteName)}${field("Business type", "businessType", seo.businessType || "LocalBusiness", { type: "select", choices: ["Organization", "LocalBusiness", "Store", "ProfessionalService", "Product", "Service"] })}${field("Phone", "phone", seo.phone || data.settings.contact.phone)}${field("Email", "email", seo.email || data.settings.contact.email, { type: "email" })}${field("Address", "address", seo.address || data.settings.contact.address, { type: "textarea" })}${field("Default robots setting", "defaultRobots", seo.defaultRobots || "index,follow", { type: "select", choices: ["index,follow", "noindex,nofollow"] })}${field("Enable sitemap", "sitemapEnabled", seo.sitemapEnabled !== false, { type: "checkbox" })}${field("Google Search Console verification content", "googleSiteVerification", data.settings.googleSiteVerification || "")}${field("Google Analytics / Google tag ID", "googleTagId", data.settings.googleTagId || "")}</div>${repeatable("Social profiles", "profile", [{ name: "Href", label: "Profile URL" }], profiles)}<button class="button primary sticky-save">Save SEO & Tracking</button></form></section>`;
  return adminLayout("SEO & Tracking", body, req);
}

function seoFromFriendly(settings, params) {
  settings.siteUrl = firstValue(params, "siteUrl", settings.siteUrl || PUBLIC_BASE_URL);
  settings.googleSiteVerification = firstValue(params, "googleSiteVerification", settings.googleSiteVerification || "");
  settings.googleTagId = firstValue(params, "googleTagId", settings.googleTagId || "");
  settings.seo = {
    ...(settings.seo || {}),
    siteUrl: settings.siteUrl,
    defaultSocialImage: firstValue(params, "defaultSocialImage", settings.seo?.defaultSocialImage || ""),
    organizationName: firstValue(params, "organizationName", settings.siteName || ""),
    businessType: firstValue(params, "businessType", "LocalBusiness"),
    phone: firstValue(params, "phone", settings.contact?.phone || ""),
    email: firstValue(params, "email", settings.contact?.email || ""),
    address: firstValue(params, "address", settings.contact?.address || ""),
    defaultRobots: firstValue(params, "defaultRobots", "index,follow"),
    sitemapEnabled: params.get("sitemapEnabled") === "on",
    socialProfiles: rowsFromParams(params, "profile", ["Href"]).map(item => item.href).filter(Boolean)
  };
  return settings;
}

function adminPresets(req, notice = "") {
  const presetCards = DESIGN_PRESETS.map(preset => `<article class="admin-card"><strong>${esc(preset.name)}</strong><span>${esc(preset.description)}</span><form method="post" action="/admin/presets/apply" onsubmit="return confirm('Apply this preset? Existing content will be backed up first.')"><input type="hidden" name="presetId" value="${attr(preset.id)}"><label class="check-field"><input type="checkbox" name="withDemoContent"> <span>Apply optional demo content</span></label><button class="button primary">Apply Preset</button></form><form method="get" action="/admin/presets/export"><input type="hidden" name="presetId" value="${attr(preset.id)}"><button>Export JSON</button></form></article>`).join("");
  return adminLayout("Presets", `<section class="panel"><h1>Design Presets</h1>${notice ? `<div class="notice">${esc(notice)}</div>` : ""}<p>Apply design only, or include optional demo pages where available. Existing content is backed up before changes.</p><div class="admin-grid">${presetCards}</div></section><section class="panel"><h2>Import Preset JSON</h2><form method="post" action="/admin/presets/import" class="friendly-form"><textarea name="json" class="json-editor" spellcheck="false"></textarea><button class="button primary">Import Preset</button></form></section><section class="panel"><h2>Site Import / Export</h2><p>Use these tools to duplicate a client configuration. Admin credentials are not included.</p><div class="row"><a class="button" href="/admin/export-site">Export Site JSON</a></div><form method="post" action="/admin/import-site" class="friendly-form" onsubmit="return confirm('Importing replaces site content. A backup will be created first.')"><textarea name="json" class="json-editor" spellcheck="false"></textarea><button class="button danger">Import Complete Site</button></form></section>`, req);
}

function fieldValueForEdit(item, fieldDef) {
  const value = item[fieldDef.name];
  if (fieldDef.structured === "lines") return (value || []).join("\n");
  if (fieldDef.structured === "pairs") return (value || []).map(pair => `${pair.label || ""}|${pair.value || ""}`).join("\n");
  return value ?? "";
}

function collectionItemFromForm(schema, existing, params) {
  const item = schemaClone(existing || {});
  for (const fieldDef of schema.fields) {
    if (fieldDef.type === "checkbox") item[fieldDef.name] = params.get(fieldDef.name) === "on";
    else if (fieldDef.type === "number") item[fieldDef.name] = Number(firstValue(params, fieldDef.name, item[fieldDef.name] || 0)) || 0;
    else if (fieldDef.structured === "lines") item[fieldDef.name] = lines(firstValue(params, fieldDef.name, ""));
    else if (fieldDef.structured === "pairs") item[fieldDef.name] = pairLines(firstValue(params, fieldDef.name, ""));
    else item[fieldDef.name] = firstValue(params, fieldDef.name, item[fieldDef.name] || "");
  }
  const title = item[schema.titleField] || item.title || item.name || schema.singular;
  item.slug = schemaSlugify(item.slug || title);
  item.id = item.id || `${schema.route}-${item.slug}`;
  return item;
}

function adminCollection(req, key, notice = "") {
  const schema = COLLECTION_SCHEMAS[key];
  const data = siteData();
  if (!schema) return adminLayout("Not Found", `<section class="panel"><h1>Collection not found</h1></section>`, req);
  const rows = (data[key] || []).map(item => `<tr><td><strong>${esc(item[schema.titleField] || item.title || item.name || item.question || "Untitled")}</strong><br><small>${esc(item.slug || "")}</small></td><td>${esc(item.status || "")}</td><td>${item.featured ? "Featured" : ""}</td><td class="tools"><a class="button" href="/admin/collections/${attr(key)}/${attr(item.slug)}">Edit</a><form method="post" action="/admin/collections/${attr(key)}/${attr(item.slug)}/duplicate"><button>Duplicate</button></form><form method="post" action="/admin/collections/${attr(key)}/${attr(item.slug)}/delete" onsubmit="return confirm('Delete this item?')"><button class="danger">Delete</button></form></td></tr>`).join("");
  return adminLayout(schema.label, `<section class="panel"><div class="split-admin-head"><div><h1>${esc(schema.label)}</h1><p>Reusable content can be inserted into sections across pages.</p></div><form method="post" action="/admin/collections/${attr(key)}/add"><button class="button primary">Add ${esc(schema.singular)}</button></form></div>${notice ? `<div class="notice">${esc(notice)}</div>` : ""}<table><thead><tr><th>Item</th><th>Status</th><th>Featured</th><th></th></tr></thead><tbody>${rows || `<tr><td colspan="4">No items yet.</td></tr>`}</tbody></table><details class="advanced-json"><summary>Advanced JSON fallback</summary><form method="post" action="/admin/collections/${attr(key)}/json"><textarea name="json" class="json-editor tall" spellcheck="false">${jsonText(data[key] || [])}</textarea><button class="button">Save Collection JSON</button></form></details></section>`, req);
}

function adminCollectionItem(req, key, slug, notice = "") {
  const schema = COLLECTION_SCHEMAS[key];
  const data = siteData();
  const item = (data[key] || []).find(entry => entry.slug === slug);
  if (!schema || !item) return adminLayout("Not Found", `<section class="panel"><h1>Item not found</h1></section>`, req);
  const assets = assetFiles();
  const fields = schema.fields.map(fieldDef => {
    const value = fieldValueForEdit(item, fieldDef);
    if (fieldDef.type === "image") return imageField(fieldDef.label, fieldDef.name, value, assets);
    return field(fieldDef.label, fieldDef.name, value, { type: fieldDef.type || "text", choices: fieldDef.choices || [], help: fieldDef.help });
  }).join("");
  return adminLayout(`Edit ${schema.singular}`, `<section class="panel"><p><a href="/admin/collections/${attr(key)}">← ${esc(schema.label)}</a></p><h1>Edit ${esc(schema.singular)}</h1>${notice ? `<div class="notice">${esc(notice)}</div>` : ""}<form method="post" action="/admin/collections/${attr(key)}/${attr(slug)}/save" class="friendly-form"><div class="form-grid">${fields}</div><button class="button primary sticky-save">Save ${esc(schema.singular)}</button></form><details class="advanced-json"><summary>Advanced JSON fallback</summary><form method="post" action="/admin/collections/${attr(key)}/${attr(slug)}/json"><textarea name="json" class="json-editor tall" spellcheck="false">${jsonText(item)}</textarea><button class="button">Save Item JSON</button></form></details></section>`, req);
}

function enquiryStatusOptions(current = "new") {
  return ["new", "contacted", "qualified", "closed", "spam"].map(status => `<option value="${attr(status)}" ${status === current ? "selected" : ""}>${esc(status)}</option>`).join("");
}

function normalizedEnquiries() {
  return readJson(ENQUIRIES_FILE, []).map((item, index) => ({ id: item.id || `enquiry-${index}`, status: item.status || "new", notes: item.notes || "", ...item }));
}

function adminEnquiries(req, notice = "") {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const query = String(url.searchParams.get("q") || "").toLowerCase();
  const status = String(url.searchParams.get("status") || "");
  const filtered = normalizedEnquiries().filter(item => (!status || item.status === status) && (!query || JSON.stringify(item).toLowerCase().includes(query)));
  const rows = filtered.map(item => `<tr><td><strong>${esc(item.name || "Unknown")}</strong><br><small>${esc(item.createdAt || "")}</small></td><td>${esc(item.phone || "")}<br>${esc(item.email || "")}</td><td>${esc(item.requirementType || "")}<br><small>${esc(item.message || "")}</small></td><td><form method="post" action="/admin/enquiries/update" class="stack"><input type="hidden" name="id" value="${attr(item.id)}"><select name="status">${enquiryStatusOptions(item.status)}</select><textarea name="notes" placeholder="Internal note">${esc(item.notes || "")}</textarea><button>Save</button></form></td><td><form method="post" action="/admin/enquiries/delete" onsubmit="return confirm('Delete this enquiry?')"><input type="hidden" name="id" value="${attr(item.id)}"><button class="danger">Delete</button></form></td></tr>`).join("");
  return adminLayout("Enquiries", `<section class="panel"><div class="split-admin-head"><div><h1>Enquiries</h1><p>Manage enquiry status and internal notes. Enquiries are not included in public GitHub sync.</p></div><a class="button" href="/admin/enquiries/export.csv">Export CSV</a></div>${notice ? `<div class="notice">${esc(notice)}</div>` : ""}<form method="get" action="/admin/enquiries" class="inline"><input name="q" value="${attr(query)}" placeholder="Search"><select name="status"><option value="">All statuses</option>${["new", "contacted", "qualified", "closed", "spam"].map(item => `<option value="${attr(item)}" ${item === status ? "selected" : ""}>${esc(item)}</option>`).join("")}</select><button>Filter</button></form><table><thead><tr><th>Name</th><th>Contact</th><th>Requirement</th><th>Status / note</th><th></th></tr></thead><tbody>${rows || `<tr><td colspan="5">No enquiries found.</td></tr>`}</tbody></table></section>`, req);
}

function csvEscape(value) {
  return `"${String(value ?? "").replace(/"/g, "\"\"")}"`;
}

function enquiriesCsv() {
  const headers = ["createdAt", "name", "phone", "email", "company", "location", "requirementType", "message", "status", "notes"];
  return `${headers.join(",")}\n${normalizedEnquiries().map(item => headers.map(key => csvEscape(item[key])).join(",")).join("\n")}\n`;
}

function adminPreview(req) {
  const data = siteData();
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const selectedPath = decodeURIComponent(url.searchParams.get("path") || "/");
  const pageOptions = (data.pages || []).map(page => `<option value="${attr(page.path)}" ${page.path === selectedPath ? "selected" : ""}>${esc(page.title)} (${esc(page.path)})</option>`).join("");
  return adminLayout("Preview", `<section class="panel"><h1>Page Preview</h1><form method="get" action="/admin/preview" class="inline"><select name="path">${pageOptions}</select><button>Open</button></form><div class="preview-actions"><a class="button" href="${attr(selectedPath)}">Live page</a><a class="button" target="_blank" href="${attr(selectedPath)}">Open new tab</a><a class="button" href="${attr(selectedPath)}?view=desktop">Desktop width</a><a class="button" href="${attr(selectedPath)}?view=mobile">Mobile width</a><a class="button" href="${attr(selectedPath)}?view=amp">Lightweight view</a></div><div class="preview-frame-row"><iframe class="preview-desktop" src="${attr(selectedPath)}?view=desktop" title="Desktop preview"></iframe><iframe class="preview-mobile" src="${attr(selectedPath)}?view=mobile" title="Mobile preview"></iframe></div></section>`, req);
}

function adminSync(req, result = null, error = "") {
  const config = githubConfig();
  const files = localSyncFiles().map(item => item.rel);
  const missing = [];
  if (!config.enabled) missing.push("GITHUB_SYNC_ENABLED=true");
  if (!config.token) missing.push("GITHUB_TOKEN");
  if (!config.repo) missing.push("GITHUB_REPO");
  const status = missing.length
    ? `<div class="notice danger-note">Missing: ${missing.map(esc).join(", ")}</div>`
    : `<div class="notice">Ready to sync to ${esc(config.repo)} on branch ${esc(config.branch)}.</div>`;
  const resultHtml = result ? `<div class="notice"><strong>GitHub sync complete.</strong><br>Uploaded/updated ${result.synced.length} file(s). Deleted ${result.deleted.length} stale upload(s).</div>` : "";
  const errorHtml = error ? `<div class="notice danger-note">${esc(error)}</div>` : "";
  const body = `<section class="panel"><h1>GitHub Sync</h1>${status}${resultHtml}${errorHtml}<p>This pushes admin-edited website content back to GitHub using the GitHub Contents API. By default it syncs <code>data/site.json</code> and files in <code>public/uploads/</code>. It does not sync contact enquiries.</p><div class="subpanel"><h2>Current Config</h2><table><tbody><tr><th>Repo</th><td>${esc(config.repo || "Not set")}</td></tr><tr><th>Branch</th><td>${esc(config.branch)}</td></tr><tr><th>Path in repo</th><td>${esc(config.root || "repo root")}</td></tr><tr><th>Auto sync</th><td>${config.auto ? "On" : "Off"}</td></tr><tr><th>Uploads</th><td>${config.includeUploads ? "Included" : "Not included"}</td></tr><tr><th>Admin credentials file</th><td>${config.includeAdmin ? "Included" : "Not included"}</td></tr></tbody></table></div><div class="subpanel"><h2>Files Ready To Sync</h2><p>${files.length ? files.map(file => `<code>${esc(file)}</code>`).join(" ") : "No files found."}</p></div><form method="post" action="/admin/github-sync"><button class="button primary" ${missing.length ? "disabled" : ""}>Sync Now To GitHub</button></form></section>`;
  return adminLayout("GitHub Sync", body, req);
}

function adminAccount(req, notice = "", error = "") {
  const admin = adminData();
  const body = `<section class="panel"><h1>Admin Account</h1>${notice ? `<div class="notice">${esc(notice)}</div>` : ""}${error ? `<div class="notice danger-note">${esc(error)}</div>` : ""}<p>Change the admin login ID and password from here. You must enter the current password before saving. After a successful change, all admin sessions are logged out.</p><form method="post" action="/admin/account" class="friendly-form"><div class="form-grid">${field("Admin login ID", "username", admin.username || "admin")}${field("Current password", "currentPassword", "", { type: "password" })}${field("New password", "newPassword", "", { type: "password", help: "Leave blank to keep the current password. Use at least 10 characters." })}${field("Confirm new password", "confirmPassword", "", { type: "password" })}</div><button class="button primary">Update Admin Login</button></form><p><small>If <code>GITHUB_SYNC_INCLUDE_ADMIN=true</code> is set, the hashed admin credential file can also be synced back to GitHub. Keep the repository private if you enable that.</small></p></section>`;
  return adminLayout("Admin Account", body, req);
}

function linksFromLines(value) {
  return linesToArray(value).map(line => {
    const [label, href] = line.split("|").map(part => part.trim());
    return label && href ? { label, href } : null;
  }).filter(Boolean);
}

function settingsFromFriendly(existing, params) {
  const colorKeys = ["navy950", "navy900", "navy800", "navy700", "steel700", "steel500", "steel300", "steel200", "steel100", "paper", "white", "accent", "accentDark", "teal"];
  const settings = deepClone(existing);
  settings.siteName = firstValue(params, "siteName", settings.siteName);
  settings.siteUrl = firstValue(params, "siteUrl", settings.siteUrl || PUBLIC_BASE_URL);
  settings.descriptor = firstValue(params, "descriptor", settings.descriptor);
  settings.logoMark = firstValue(params, "logoMark", settings.logoMark);
  settings.logoImage = firstValue(params, "logoImage", settings.logoImage || "");
  settings.faviconImage = firstValue(params, "faviconImage", settings.faviconImage || "");
  settings.logoDisplayHeight = firstValue(params, "logoDisplayHeight", settings.logoDisplayHeight || "54px");
  settings.logoHideText = params.get("logoHideText") === "on";
  settings.adminNotice = firstValue(params, "adminNotice", settings.adminNotice || "");
  settings.googleSiteVerification = firstValue(params, "googleSiteVerification", settings.googleSiteVerification || "");
  settings.googleTagId = firstValue(params, "googleTagId", settings.googleTagId || "");
  settings.header = settings.header || {};
  settings.header.main = settings.header.main || {};
  settings.header.sticky = params.get("headerSticky") === "on";
  settings.header.backgroundColor = firstValue(params, "headerBackgroundColor", settings.header.backgroundColor || "#FFFFFF");
  settings.header.linkColor = firstValue(params, "headerLinkColor", settings.header.linkColor || "#063047");
  settings.header.activeColor = firstValue(params, "headerActiveColor", settings.header.activeColor || "#0E7B60");
  settings.header.borderColor = firstValue(params, "headerBorderColor", settings.header.borderColor || "#DCEBEC");
  settings.header.cta = {
    label: firstValue(params, "headerCtaLabel", settings.header.cta?.label || ""),
    href: firstValue(params, "headerCtaHref", settings.header.cta?.href || "")
  };
  settings.header.nav = rowsFromParams(params, "nav", ["Label", "Href"]);
  settings.header.main.sticky = settings.header.sticky;
  settings.header.main.backgroundColor = settings.header.backgroundColor;
  settings.header.main.linkColor = settings.header.linkColor;
  settings.header.main.activeColor = settings.header.activeColor;
  settings.header.main.borderColor = settings.header.borderColor;
  settings.header.main.ctaLabel = settings.header.cta.label;
  settings.header.main.ctaHref = settings.header.cta.href;
  settings.header.main.showCta = Boolean(settings.header.cta.label);
  settings.header.main.logoHeight = settings.logoDisplayHeight;
  settings.colors = settings.colors || {};
  colorKeys.forEach(key => {
    settings.colors[key] = firstValue(params, `color_${key}`, settings.colors[key] || "#000000");
  });
  settings.contact = settings.contact || {};
  settings.contact.phone = firstValue(params, "contactPhone", settings.contact.phone || "");
  settings.contact.whatsapp = firstValue(params, "contactWhatsapp", settings.contact.whatsapp || "");
  settings.contact.email = firstValue(params, "contactEmail", settings.contact.email || "");
  settings.contact.mapUrl = firstValue(params, "contactMapUrl", settings.contact.mapUrl || "");
  settings.contact.address = firstValue(params, "contactAddress", settings.contact.address || "");
  settings.contact.formIntro = firstValue(params, "contactFormIntro", settings.contact.formIntro || "");
  settings.footer = settings.footer || {};
  settings.footer.overview = firstValue(params, "footerOverview", settings.footer.overview || "");
  settings.footer.copyright = firstValue(params, "footerCopyright", settings.footer.copyright || "");
  settings.footer.columns = rowsFromParams(params, "footerColumn", ["Title", "Links"]).map(column => ({
    title: column.title,
    links: linksFromLines(column.links)
  }));
  return settings;
}

function articlesFromFriendly(params) {
  return rowsFromParams(params, "article", ["Title", "Slug", "Category", "Excerpt", "Body"]).map(article => ({
    title: article.title,
    slug: article.slug || slugify(article.title),
    category: article.category,
    excerpt: article.excerpt,
    body: linesToArray(article.body)
  }));
}

async function writeSiteWithNotice(data, reason, notice) {
  const migrated = migrateSite(data);
  const failures = validateSiteData(migrated);
  if (failures.length) throw new Error(failures.join("; "));
  await backupSite(reason);
  await writeJson(SITE_FILE, migrated);
  return `${notice}${await autoSyncNotice(reason)}`;
}

async function staticFile(req, res, pathname) {
  const safe = path.normalize(pathname).replace(/^(\.\.[/\\])+/, "");
  const file = path.join(PUBLIC_DIR, safe);
  if (!file.startsWith(PUBLIC_DIR) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return false;
  const ext = path.extname(file).toLowerCase();
  const cache = /^admin\.(css|js)$/i.test(path.basename(file)) ? "no-cache" : /\.(jpg|jpeg|png|svg|webp|css|js)$/i.test(file) ? "public, max-age=31536000" : "no-cache";
  send(res, 200, await fsp.readFile(file), MIME[ext] || "application/octet-stream", { "Cache-Control": cache });
  return true;
}

async function handleAdmin(req, res, url) {
  const pathname = url.pathname;
  if (pathname === "/admin/login" && req.method === "GET") {
    return send(res, 200, adminLayout("Login", `<section class="login-card"><h1>Admin Login</h1><form method="post" action="/admin/login"><label>Username<input name="username" required autofocus></label><label>Password<input name="password" type="password" required></label><button class="button primary">Login</button></form></section>`, req));
  }
  if (pathname === "/admin/login" && req.method === "POST") {
    const form = await readForm(req);
    const admin = adminData();
    if (form.username === admin.username && verifyPassword(form.password || "", admin)) {
      const cookie = makeSessionCookie(admin);
      res.writeHead(303, { Location: "/admin", "Set-Cookie": `${SESSION_COOKIE}=${encodeURIComponent(cookie)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=86400` });
      return res.end();
    }
    return send(res, 401, adminLayout("Login Failed", `<section class="login-card"><h1>Login failed</h1><p>Check the username and password.</p><p><a href="/admin/login">Try again</a></p></section>`, req));
  }
  if (pathname === "/admin/logout" && req.method === "POST") {
    res.writeHead(303, { Location: "/admin/login", "Set-Cookie": `${SESSION_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0` });
    return res.end();
  }
  if (!isAuthed(req)) return redirect(res, "/admin/login");
  if (pathname === "/admin") return send(res, 200, adminHome(req));
  if (pathname === "/admin/github-sync" && req.method === "GET") return send(res, 200, adminSync(req));
  if (pathname === "/admin/github-sync" && req.method === "POST") {
    try {
      const result = await syncToGitHub("Manual admin sync");
      return send(res, 200, adminSync(req, result));
    } catch (error) {
      return send(res, 200, adminSync(req, null, error.message));
    }
  }
  if (pathname === "/admin/account" && req.method === "GET") return send(res, 200, adminAccount(req));
  if (pathname === "/admin/account" && req.method === "POST") {
    const form = await readForm(req);
    const admin = adminData();
    const username = String(form.username || "").trim();
    const newPassword = String(form.newPassword || "");
    if (!username) return send(res, 200, adminAccount(req, "", "Admin login ID is required."));
    if (!verifyPassword(form.currentPassword || "", admin)) return send(res, 200, adminAccount(req, "", "Current password is incorrect."));
    if (newPassword && newPassword.length < 10) return send(res, 200, adminAccount(req, "", "New password must be at least 10 characters."));
    if (newPassword && newPassword !== String(form.confirmPassword || "")) return send(res, 200, adminAccount(req, "", "New password and confirmation do not match."));
    const nextAdmin = newPassword ? makeAdminRecord(username, newPassword, admin) : { ...admin, username, sessionSecret: crypto.randomBytes(32).toString("hex") };
    await writeJson(ADMIN_FILE, nextAdmin);
    const syncNote = githubConfig().includeAdmin ? await autoSyncNotice("Admin credential update") : "";
    return send(res, 200, adminLayout("Admin Updated", `<section class="login-card"><h1>Admin login updated</h1><p>Your admin ID/password settings were saved.${esc(syncNote)}</p><p><a class="button primary" href="/admin/login">Log in again</a></p></section>`, req));
  }
  if (pathname === "/admin/design" && req.method === "GET") return send(res, 200, adminDesign(req));
  if (pathname === "/admin/design" && req.method === "POST") {
    const params = await readFormParams(req);
    const data = siteData();
    data.settings.design = designFromFriendly(data.settings.design || {}, params);
    const notice = await writeSiteWithNotice(data, "Design token update", "Global design saved.");
    return send(res, 200, adminDesign(req, notice));
  }
  if (pathname === "/admin/header" && req.method === "GET") return send(res, 200, adminHeader(req));
  if (pathname === "/admin/header" && req.method === "POST") {
    const params = await readFormParams(req);
    const data = siteData();
    data.settings.header = headerFromFriendly(data.settings.header || {}, params);
    data.settings.logoDisplayHeight = data.settings.header.main.logoHeight || data.settings.logoDisplayHeight;
    const notice = await writeSiteWithNotice(data, "Header settings update", "Header saved.");
    return send(res, 200, adminHeader(req, notice));
  }
  if (pathname === "/admin/footer" && req.method === "GET") return send(res, 200, adminFooter(req));
  if (pathname === "/admin/footer" && req.method === "POST") {
    const params = await readFormParams(req);
    const data = siteData();
    data.settings.footer = footerFromFriendly(data.settings.footer || {}, params);
    const notice = await writeSiteWithNotice(data, "Footer settings update", "Footer saved.");
    return send(res, 200, adminFooter(req, notice));
  }
  if (pathname === "/admin/seo" && req.method === "GET") return send(res, 200, adminSeo(req));
  if (pathname === "/admin/seo" && req.method === "POST") {
    const params = await readFormParams(req);
    const data = siteData();
    data.settings = seoFromFriendly(data.settings, params);
    const notice = await writeSiteWithNotice(data, "SEO settings update", "SEO and tracking saved.");
    return send(res, 200, adminSeo(req, notice));
  }
  if (pathname === "/admin/presets" && req.method === "GET") return send(res, 200, adminPresets(req));
  if (pathname === "/admin/presets/apply" && req.method === "POST") {
    const form = await readForm(req);
    const data = applyPreset(siteData(), form.presetId, form.withDemoContent === "on");
    const notice = await writeSiteWithNotice(data, "Design preset apply", "Preset applied.");
    return send(res, 200, adminPresets(req, notice));
  }
  if (pathname === "/admin/presets/export" && req.method === "GET") {
    const presetId = url.searchParams.get("presetId");
    const preset = DESIGN_PRESETS.find(item => item.id === presetId) || DESIGN_PRESETS[0];
    return send(res, 200, JSON.stringify(preset, null, 2), "application/json; charset=utf-8", { "Content-Disposition": `attachment; filename="${preset.id}.json"` });
  }
  if (pathname === "/admin/presets/import" && req.method === "POST") {
    const form = await readForm(req);
    const preset = JSON.parse(form.json || "{}");
    const data = siteData();
    data.presets = [...(data.presets || []).filter(item => item.id !== preset.id), preset];
    const notice = await writeSiteWithNotice(data, "Preset import", "Preset imported.");
    return send(res, 200, adminPresets(req, notice));
  }
  if (pathname === "/admin/export-site" && req.method === "GET") {
    return send(res, 200, JSON.stringify(siteData(), null, 2), "application/json; charset=utf-8", { "Content-Disposition": "attachment; filename=\"site-export.json\"" });
  }
  if (pathname === "/admin/import-site" && req.method === "POST") {
    const form = await readForm(req);
    const imported = JSON.parse(form.json || "{}");
    const notice = await writeSiteWithNotice(imported, "Complete site import", "Site configuration imported.");
    return send(res, 200, adminPresets(req, notice));
  }
  if (pathname === "/admin/enquiries" && req.method === "GET") return send(res, 200, adminEnquiries(req));
  if (pathname === "/admin/enquiries/export.csv" && req.method === "GET") return send(res, 200, enquiriesCsv(), "text/csv; charset=utf-8", { "Content-Disposition": "attachment; filename=\"enquiries.csv\"" });
  if (pathname === "/admin/enquiries/update" && req.method === "POST") {
    const form = await readForm(req);
    const enquiries = normalizedEnquiries();
    const item = enquiries.find(entry => entry.id === form.id);
    if (item) {
      item.status = form.status || item.status || "new";
      item.notes = form.notes || "";
    }
    await writeJson(ENQUIRIES_FILE, enquiries);
    return send(res, 200, adminEnquiries(req, "Enquiry updated."));
  }
  if (pathname === "/admin/enquiries/delete" && req.method === "POST") {
    const form = await readForm(req);
    await writeJson(ENQUIRIES_FILE, normalizedEnquiries().filter(item => item.id !== form.id));
    return send(res, 200, adminEnquiries(req, "Enquiry deleted."));
  }
  if (pathname === "/admin/preview" && req.method === "GET") return send(res, 200, adminPreview(req));
  if (pathname === "/admin/pages") return send(res, 200, adminPages(req));
  if (pathname === "/admin/pages/new" && req.method === "GET") return send(res, 200, newPageForm(req));
  if (pathname === "/admin/pages/new" && req.method === "POST") {
    const form = await readForm(req);
    const data = siteData();
    const newPage = createPageFromTemplate(form.template || "blank-modular", form.title || "New Page", form.path || "");
    newPage.status = form.published === "on" ? "published" : "draft";
    newPage.showInNavigation = form.showInNavigation === "on";
    newPage.metaTitle = form.metaTitle || "";
    newPage.metaDescription = form.metaDescription || "";
    data.pages.push(newPage);
    const notice = await writeSiteWithNotice(data, "Page create", "Page created.");
    return send(res, 200, pageEditor(req, newPage.slug, notice));
  }
  if (pathname === "/admin/settings" && req.method === "GET") return send(res, 200, adminSettings(req));
  if (pathname === "/admin/settings" && req.method === "POST") {
    const form = await readForm(req);
    const data = siteData();
    data.settings = JSON.parse(form.json);
    const notice = await writeSiteWithNotice(data, "Settings JSON update", "Settings saved.");
    return send(res, 200, adminSettings(req, notice));
  }
  if (pathname === "/admin/settings/friendly" && req.method === "POST") {
    const params = await readFormParams(req);
    const data = siteData();
    data.settings = settingsFromFriendly(data.settings || {}, params);
    const notice = await writeSiteWithNotice(data, "Settings form update", "Settings saved.");
    return send(res, 200, adminSettings(req, notice));
  }
  if (pathname === "/admin/articles" && req.method === "GET") return send(res, 200, adminArticles(req));
  if (pathname === "/admin/articles" && req.method === "POST") {
    const form = await readForm(req);
    const data = siteData();
    data.articles = JSON.parse(form.json);
    const notice = await writeSiteWithNotice(data, "Articles JSON update", "Articles saved.");
    return send(res, 200, adminArticles(req, notice));
  }
  if (pathname === "/admin/articles/friendly" && req.method === "POST") {
    const params = await readFormParams(req);
    const data = siteData();
    data.articles = articlesFromFriendly(params);
    const notice = await writeSiteWithNotice(data, "Articles form update", "Articles saved.");
    return send(res, 200, adminArticles(req, notice));
  }
  if (pathname === "/admin/assets" && req.method === "GET") return send(res, 200, adminAssets(req));
  if (pathname === "/admin/assets/upload" && req.method === "POST") {
    const { files } = await readMultipart(req);
    const saved = await saveUpload(files[0]);
    const syncNote = await autoSyncNotice("Image upload");
    return send(res, 200, adminAssets(req, `${saved ? `Uploaded ${saved}` : "No image uploaded."}${syncNote}`));
  }
  if (pathname === "/admin/assets/delete" && req.method === "POST") {
    const form = await readForm(req);
    if (String(form.path || "").startsWith("/uploads/")) {
      const file = path.join(PUBLIC_DIR, form.path);
      if (file.startsWith(UPLOAD_DIR) && fs.existsSync(file)) {
        for (const variant of optimizedVariantsFor(PUBLIC_DIR, form.path)) {
          if (variant.filePath.startsWith(UPLOAD_DIR) && fs.existsSync(variant.filePath)) await fsp.unlink(variant.filePath);
        }
        await fsp.unlink(file);
      }
    }
    const syncNote = await autoSyncNotice("Image delete");
    return send(res, 200, adminAssets(req, `Uploaded image deleted.${syncNote}`));
  }
  const collectionListMatch = pathname.match(/^\/admin\/collections\/([^/]+)$/);
  if (collectionListMatch && req.method === "GET") return send(res, 200, adminCollection(req, collectionListMatch[1]));
  if (collectionListMatch && req.method === "POST") {
    const key = collectionListMatch[1];
    const schema = COLLECTION_SCHEMAS[key];
    if (!schema) return send(res, 404, "Collection not found");
    const form = await readForm(req);
    const data = siteData();
    if (pathname.endsWith("/json")) return send(res, 404, "Not found");
    data[key] = JSON.parse(form.json || "[]");
    const notice = await writeSiteWithNotice(data, `${schema.label} JSON update`, `${schema.label} saved.`);
    return send(res, 200, adminCollection(req, key, notice));
  }
  const collectionAddMatch = pathname.match(/^\/admin\/collections\/([^/]+)\/add$/);
  if (collectionAddMatch && req.method === "POST") {
    const key = collectionAddMatch[1];
    const schema = COLLECTION_SCHEMAS[key];
    if (!schema) return send(res, 404, "Collection not found");
    const data = siteData();
    const title = `New ${schema.singular}`;
    const item = collectionItemFromForm(schema, { [schema.titleField]: title, slug: `${schemaSlugify(title)}-${Date.now()}`, status: "draft", displayOrder: (data[key] || []).length + 1 }, new URLSearchParams());
    data[key] = [...(data[key] || []), item];
    const notice = await writeSiteWithNotice(data, `${schema.singular} add`, `${schema.singular} added.`);
    return send(res, 200, adminCollectionItem(req, key, item.slug, notice));
  }
  const collectionJsonMatch = pathname.match(/^\/admin\/collections\/([^/]+)\/json$/);
  if (collectionJsonMatch && req.method === "POST") {
    const key = collectionJsonMatch[1];
    const schema = COLLECTION_SCHEMAS[key];
    if (!schema) return send(res, 404, "Collection not found");
    const form = await readForm(req);
    const data = siteData();
    data[key] = JSON.parse(form.json || "[]");
    const notice = await writeSiteWithNotice(data, `${schema.label} JSON update`, `${schema.label} saved.`);
    return send(res, 200, adminCollection(req, key, notice));
  }
  const collectionItemMatch = pathname.match(/^\/admin\/collections\/([^/]+)\/([^/]+)$/);
  if (collectionItemMatch && req.method === "GET") return send(res, 200, adminCollectionItem(req, collectionItemMatch[1], collectionItemMatch[2]));
  const collectionActionMatch = pathname.match(/^\/admin\/collections\/([^/]+)\/([^/]+)\/(.+)$/);
  if (collectionActionMatch && req.method === "POST") {
    const [, key, itemSlug, action] = collectionActionMatch;
    const schema = COLLECTION_SCHEMAS[key];
    if (!schema) return send(res, 404, "Collection not found");
    const data = siteData();
    const items = data[key] || [];
    const index = items.findIndex(item => item.slug === itemSlug);
    if (index === -1) return send(res, 404, "Item not found");
    if (action === "save") {
      const params = await readFormParams(req);
      items[index] = collectionItemFromForm(schema, items[index], params);
      const notice = await writeSiteWithNotice(data, `${schema.singular} save`, `${schema.singular} saved.`);
      return send(res, 200, adminCollectionItem(req, key, items[index].slug, notice));
    }
    if (action === "json") {
      const form = await readForm(req);
      items[index] = JSON.parse(form.json || "{}");
      const notice = await writeSiteWithNotice(data, `${schema.singular} JSON save`, `${schema.singular} saved.`);
      return send(res, 200, adminCollectionItem(req, key, items[index].slug, notice));
    }
    if (action === "duplicate") {
      const copy = schemaClone(items[index]);
      copy.slug = `${copy.slug}-copy-${Date.now()}`;
      copy[schema.titleField] = `${copy[schema.titleField] || schema.singular} Copy`;
      copy.status = "draft";
      items.splice(index + 1, 0, copy);
      const notice = await writeSiteWithNotice(data, `${schema.singular} duplicate`, `${schema.singular} duplicated.`);
      return send(res, 200, adminCollection(req, key, notice));
    }
    if (action === "delete") {
      items.splice(index, 1);
      const notice = await writeSiteWithNotice(data, `${schema.singular} delete`, `${schema.singular} deleted.`);
      return send(res, 200, adminCollection(req, key, notice));
    }
  }
  const pageMatch = pathname.match(/^\/admin\/pages\/([^/]+)$/);
  if (pageMatch && req.method === "GET") return send(res, 200, pageEditor(req, pageMatch[1]));
  const actionMatch = pathname.match(/^\/admin\/pages\/([^/]+)\/(.+)$/);
  if (actionMatch && req.method === "POST") {
    const slug = actionMatch[1];
    const action = actionMatch[2];
    const data = siteData();
    const page = data.pages.find(item => item.slug === slug);
    if (!page) return send(res, 404, "Page not found");
    if (action === "duplicate") {
      const copy = schemaClone(page);
      copy.slug = `${page.slug}-copy-${Date.now()}`;
      copy.path = `${page.path.replace(/\/$/, "") || "/page"}-copy-${Date.now()}`.replace(/^\/?/, "/");
      copy.title = `${page.title} Copy`;
      copy.status = "draft";
      copy.showInNavigation = false;
      copy.sections = (copy.sections || []).map(duplicateSection);
      data.pages.push(copy);
      const notice = await writeSiteWithNotice(data, "Page duplicate", "Page duplicated.");
      return send(res, 200, pageEditor(req, copy.slug, notice));
    }
    if (action === "delete") {
      if (page.path === "/") {
        page.status = "draft";
        page.showInNavigation = false;
      } else {
        page.status = "archived";
        page.archived = true;
        page.showInNavigation = false;
      }
      const notice = await writeSiteWithNotice(data, "Page delete", "Page archived safely.");
      return send(res, 200, adminPages(req, notice));
    }
    if (action === "meta") {
      const form = await readForm(req);
      page.title = form.title || page.title;
      page.navLabel = form.navLabel || page.title;
      page.path = form.path || page.path;
      page.status = form.status || page.status || "published";
      page.archived = page.status === "archived";
      page.showInNavigation = form.showInNavigation === "on";
      page.navigationOrder = Number(form.navigationOrder || 0);
      page.parentNav = form.parentNav || "";
      page.template = form.template || page.template || "blank-modular";
      page.metaTitle = form.metaTitle || "";
      page.metaDescription = form.metaDescription || "";
      page.canonicalUrl = form.canonicalUrl || "";
      page.indexable = form.indexable === "on";
      page.follow = form.follow === "on";
      page.socialImage = form.socialImage || "";
      page.structuredDataType = form.structuredDataType || "WebPage";
      page.headerOverrides = {
        useGlobal: form.headerUseGlobal === "on",
        hideTopBar: form.headerHideTopBar === "on",
        hideMainHeader: form.headerHideMainHeader === "on",
        forceSolid: form.headerForceSolid === "on",
        forceTransparent: form.headerForceTransparent === "on",
        height: form.headerHeight || "global"
      };
      page.footerOverrides = {
        hideFooter: form.hideFooter === "on"
      };
      const notice = await writeSiteWithNotice(data, "Page meta update", "Page meta saved.");
      return send(res, 200, pageEditor(req, slug, notice));
    }
    if (action === "sections/add") {
      const form = await readForm(req);
      page.sections.push(sectionDefault(form.type || "content"));
      const notice = await writeSiteWithNotice(data, "Section add", "Section added.");
      return send(res, 200, pageEditor(req, slug, notice));
    }
    if (action === "sections/duplicate") {
      const form = await readForm(req);
      const index = Number(form.index);
      const source = page.sections[index];
      if (source) page.sections.splice(index + 1, 0, duplicateSection(source));
      const notice = await writeSiteWithNotice(data, "Section duplicate", "Section duplicated.");
      return send(res, 200, pageEditor(req, slug, notice));
    }
    if (action === "sections/save") {
      const form = await readForm(req);
      page.sections[Number(form.index)] = JSON.parse(form.json);
      const notice = await writeSiteWithNotice(data, "Section JSON update", "Section saved.");
      return send(res, 200, pageEditor(req, slug, notice));
    }
    if (action === "sections/friendly-save") {
      const params = await readFormParams(req);
      const index = Number(params.get("index"));
      const section = page.sections[index];
      page.sections[index] = buildSectionFromFriendly(section, params);
      const notice = await writeSiteWithNotice(data, "Section form update", "Section saved.");
      return send(res, 200, pageEditor(req, slug, notice));
    }
    if (action === "sections/move") {
      const form = await readForm(req);
      const index = Number(form.index);
      const next = form.dir === "up" ? index - 1 : index + 1;
      if (next >= 0 && next < page.sections.length) {
        [page.sections[index], page.sections[next]] = [page.sections[next], page.sections[index]];
      }
      const notice = await writeSiteWithNotice(data, "Section move", "Section moved.");
      return send(res, 200, pageEditor(req, slug, notice));
    }
    if (action === "sections/delete") {
      const form = await readForm(req);
      page.sections.splice(Number(form.index), 1);
      const notice = await writeSiteWithNotice(data, "Section delete", "Section deleted.");
      return send(res, 200, pageEditor(req, slug, notice));
    }
    if (action === "sections/image") {
      const { fields, files } = await readMultipart(req);
      const section = page.sections[Number(fields.index)];
      if (fields.deleteImage) {
        section.image = "";
      } else {
        const saved = await saveUpload(files[0]);
        if (saved) section.image = saved;
      }
      const notice = await writeSiteWithNotice(data, "Section image update", "Section image updated.");
      return send(res, 200, pageEditor(req, slug, notice));
    }
    if (action === "sections/image-path") {
      const form = await readForm(req);
      const section = page.sections[Number(form.index)];
      section.image = form.image || "";
      const notice = await writeSiteWithNotice(data, "Section image path update", "Section image path updated.");
      return send(res, 200, pageEditor(req, slug, notice));
    }
  }
  send(res, 404, adminLayout("Not Found", "<section class=\"panel\"><h1>Admin page not found</h1></section>", req));
}

async function handle(req, res) {
  try {
    const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
    const pathname = url.pathname.replace(/\/+$/, "") || "/";
    if ((req.method === "GET" || req.method === "HEAD") && await staticFile(req, res, pathname.slice(1))) return;
    if (pathname.startsWith("/admin")) return handleAdmin(req, res, url);
    if (pathname === "/contact" && req.method === "POST") {
      const form = await readForm(req);
      const enquiries = readJson(ENQUIRIES_FILE, []);
      const createdAt = new Date().toISOString();
      const started = Number(form.formStartedAt || 0);
      const tooFast = started && Date.now() - started < 1500;
      const spam = Boolean(form.website) || tooFast;
      delete form.website;
      delete form.formStartedAt;
      enquiries.unshift({ id: `enquiry-${Date.now()}`, ...form, status: spam ? "spam" : "new", notes: spam ? "Flagged by built-in spam protection." : "", createdAt });
      await writeJson(ENQUIRIES_FILE, enquiries.slice(0, 500));
      return redirect(res, "/contact?sent=1");
    }
    const data = siteData();
    if (pathname === "/sitemap.xml") return send(res, 200, sitemapXml(data), "application/xml; charset=utf-8");
    if (pathname === "/robots.txt") return send(res, 200, robotsTxt(data), "text/plain; charset=utf-8");
    if (pathname.startsWith("/articles/")) {
      const slug = pathname.split("/").pop();
      const article = (data.articles || []).find(item => item.slug === slug);
      if (article) return send(res, 200, renderArticle(data, article));
    }
    const page = findPage(data, pathname);
    if (page) {
      let html = renderPage(data, page, viewMode(req, url));
      if (url.searchParams.get("sent") === "1") {
        html = html.replace("<main id=\"content\">", "<main id=\"content\"><div class=\"container flash\">Thank you. Your requirement has been recorded.</div>");
      }
      return send(res, 200, html);
    }
    const notFound = { path: pathname, title: "Page not found", metaTitle: "Page not found" };
    return send(res, 404, layout(data, notFound, `<section class="page-hero grid-pattern"><div class="container"><h1>Page not found</h1><p>Use the main navigation or return home.</p><a class="btn" href="/">Return Home</a></div></section>`));
  } catch (error) {
    console.error(error);
    send(res, 500, `<h1>Server error</h1><pre>${esc(error.message)}</pre>`);
  }
}

http.createServer(handle).listen(PORT, HOST, () => {
  console.log(`Node website template running at http://${HOST}:${PORT}`);
  console.log(`Admin login: http://${HOST}:${PORT}/admin/login`);
});
