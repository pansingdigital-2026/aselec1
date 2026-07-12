const fs = require("node:fs");
const fsp = require("node:fs/promises");
const path = require("node:path");

const RESPONSIVE_WIDTHS = [320, 480, 768, 1024, 1200, 1600];
const OPTIMIZABLE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

function htmlAttr(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#039;"
  })[char]);
}

function isOptimizableImagePath(filePath) {
  return OPTIMIZABLE_EXTENSIONS.has(path.extname(String(filePath || "")).toLowerCase());
}

function isGeneratedVariant(filePath) {
  return /-\d{3,4}\.webp$/i.test(path.basename(String(filePath || "")));
}

function variantFilePath(filePath, width) {
  const ext = path.extname(filePath);
  const base = filePath.slice(0, -ext.length);
  return `${base}-${width}.webp`;
}

function variantPublicPath(publicPath, width) {
  const ext = path.extname(publicPath);
  const base = publicPath.slice(0, -ext.length);
  return `${base}-${width}.webp`;
}

function publicFilePath(publicDir, publicPath) {
  const clean = String(publicPath || "").split("?")[0].replace(/^\/+/, "");
  const file = path.join(publicDir, clean);
  return file.startsWith(publicDir) ? file : "";
}

function publicPathFromFile(publicDir, filePath) {
  return "/" + path.relative(publicDir, filePath).replaceAll(path.sep, "/");
}

function optimizedVariantsFor(publicDir, publicPath) {
  if (!publicPath || !publicPath.startsWith("/") || !isOptimizableImagePath(publicPath)) return [];
  const sourceFile = publicFilePath(publicDir, publicPath);
  if (!sourceFile) return [];
  return RESPONSIVE_WIDTHS
    .map(width => ({
      width,
      publicPath: variantPublicPath(publicPath, width),
      filePath: variantFilePath(sourceFile, width)
    }))
    .filter(item => fs.existsSync(item.filePath));
}

function responsiveImageHtml(publicDir, src, alt = "", options = {}) {
  if (!src) return "";
  const loading = options.loading || "lazy";
  const sizes = options.sizes || "(max-width: 760px) 92vw, 50vw";
  const extra = options.className ? ` class="${htmlAttr(options.className)}"` : "";
  const img = `<img src="${htmlAttr(src)}" alt="${htmlAttr(alt)}" loading="${htmlAttr(loading)}" decoding="async"${extra}>`;
  const variants = optimizedVariantsFor(publicDir, src);
  if (!variants.length) return img;
  const srcset = variants.map(item => `${htmlAttr(item.publicPath)} ${item.width}w`).join(", ");
  return `<picture><source type="image/webp" srcset="${srcset}" sizes="${htmlAttr(sizes)}">${img}</picture>`;
}

function loadSharp() {
  try {
    return require("sharp");
  } catch (error) {
    return null;
  }
}

async function optimizeImageFile(filePath, options = {}) {
  const sharp = loadSharp();
  if (!sharp) return { optimized: false, reason: "sharp unavailable", variants: [] };
  if (!isOptimizableImagePath(filePath) || isGeneratedVariant(filePath)) {
    return { optimized: false, reason: "unsupported image type", variants: [] };
  }

  const source = sharp(filePath, { failOn: "none" }).rotate();
  const metadata = await source.metadata();
  const sourceWidth = Number(metadata.width || 0);
  if (!sourceWidth) return { optimized: false, reason: "missing image dimensions", variants: [] };

  const widths = (options.widths || RESPONSIVE_WIDTHS)
    .filter(width => width <= sourceWidth)
    .concat(sourceWidth < RESPONSIVE_WIDTHS[0] ? [sourceWidth] : [])
    .filter((width, index, array) => width > 0 && array.indexOf(width) === index)
    .sort((a, b) => a - b);

  const variants = [];
  await fsp.mkdir(path.dirname(filePath), { recursive: true });
  for (const width of widths) {
    const output = variantFilePath(filePath, width);
    await sharp(filePath, { failOn: "none" })
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: options.quality || 82, effort: options.effort || 4 })
      .toFile(output);
    variants.push({ width, filePath: output });
  }

  return { optimized: true, variants };
}

module.exports = {
  RESPONSIVE_WIDTHS,
  isOptimizableImagePath,
  isGeneratedVariant,
  optimizedVariantsFor,
  responsiveImageHtml,
  optimizeImageFile,
  publicPathFromFile
};

