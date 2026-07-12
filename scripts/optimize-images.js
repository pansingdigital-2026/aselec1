const fs = require("node:fs");
const path = require("node:path");
const {
  optimizeImageFile,
  isOptimizableImagePath,
  isGeneratedVariant,
  publicPathFromFile
} = require("../lib/image-optimizer");

const root = path.resolve(__dirname, "..");
const publicDir = path.join(root, "public");
const imageRoots = [
  path.join(publicDir, "assets", "images"),
  path.join(publicDir, "uploads")
];

function walk(dir, output = []) {
  if (!fs.existsSync(dir)) return output;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(file, output);
    else output.push(file);
  }
  return output;
}

(async () => {
  const files = imageRoots
    .flatMap(dir => walk(dir))
    .filter(file => isOptimizableImagePath(file) && !isGeneratedVariant(file));

  let optimized = 0;
  let skipped = 0;
  for (const file of files) {
    const result = await optimizeImageFile(file);
    if (result.optimized) {
      optimized += 1;
      console.log(`Optimized ${publicPathFromFile(publicDir, file)} (${result.variants.length} variants)`);
    } else {
      skipped += 1;
      console.log(`Skipped ${publicPathFromFile(publicDir, file)}: ${result.reason}`);
    }
  }

  console.log(`Image optimization complete. Optimized: ${optimized}. Skipped: ${skipped}.`);
})().catch(error => {
  console.error(error);
  process.exit(1);
});

