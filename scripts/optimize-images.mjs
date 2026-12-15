/**
 * SRU image pipeline: converts the supplied source PNGs into optimised WebP files under public/images,
 * writes a manifest (dimensions, sizes, tiny blur placeholders) and an optimisation report.
 *
 * The source PNGs are NOT part of the repository (about 54 MB). Run this when assets change:
 *
 *   node scripts/optimize-images.mjs <dir-with-source-pngs> [path/to/sru-emblem.webp]
 *
 * The source directory must contain files named exactly like the keys of `ASSETS` below
 * (for example `hero-campus.png`). Output paths are simple lowercase names.
 * Requires `sharp` (installed as a Next.js dependency).
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const [, , srcDir, logoSrc] = process.argv;
if (!srcDir) {
  console.error("Usage: node scripts/optimize-images.mjs <source-png-dir> [emblem.webp]");
  process.exit(1);
}

const ROOT = process.cwd();
const OUT = path.join(ROOT, "public/images");

/** key → [output folder, max output width, size budget in KB] */
const ASSETS = {
  "hero-campus": ["hero", 1448, 380],
  "student-aspiration": ["admissions", 960, 170],
  "admission-counselling": ["admissions", 1200, 190],
  "scholarship-student": ["admissions", 960, 170],
  "parent-confidence": ["admissions", 1280, 190],
  "graduation-achievement": ["admissions", 1280, 190],
  "course-engineering": ["courses", 960, 140],
  "course-computer-applications": ["courses", 960, 140],
  "course-pharmacy": ["courses", 960, 140],
  "course-education": ["courses", 960, 140],
  "course-optometry": ["courses", 960, 140],
  "course-yoga": ["courses", 960, 140],
  "campus-library": ["campus", 1280, 195],
  "campus-classroom": ["campus", 1280, 195],
  "campus-research": ["campus", 1280, 195],
  "campus-hostel": ["campus", 1280, 195],
  "campus-sports": ["campus", 1280, 195],
  "campus-cultural": ["campus", 1280, 195],
  "campus-student-life": ["campus", 1280, 195],
  "campus-architecture": ["campus", 1400, 195],
  "placement-drive": ["careers", 1280, 195],
  "career-mentorship": ["careers", 1280, 195],
  "innovation-project": ["careers", 1280, 195],
  "brand-cta-background": ["brand", 1600, 150],
};

async function encode(input, width, budgetKb) {
  let q = 82;
  let buf;
  for (; q >= 52; q -= 4) {
    buf = await sharp(input).resize({ width, withoutEnlargement: true }).webp({ quality: q, effort: 6, smartSubsample: true }).toBuffer();
    if (buf.length <= budgetKb * 1024) break;
  }
  return { buf, quality: q };
}

const manifest = {};
const rows = [];

for (const [key, [folder, width, budget]] of Object.entries(ASSETS)) {
  const src = path.join(srcDir, `${key}.png`);
  if (!fs.existsSync(src)) {
    console.error(`Missing source: ${src}`);
    process.exit(1);
  }
  const originalBytes = fs.statSync(src).size;
  const { buf, quality } = await encode(src, width, budget);
  const rel = `${folder}/${key}.webp`;
  fs.mkdirSync(path.join(OUT, folder), { recursive: true });
  fs.writeFileSync(path.join(OUT, rel), buf);
  const meta = await sharp(buf).metadata();
  const blur = await sharp(buf).resize(16).webp({ quality: 40 }).toBuffer();
  manifest[key] = {
    src: `/images/${rel}`,
    width: meta.width,
    height: meta.height,
    bytes: buf.length,
    originalBytes,
    blurDataURL: `data:image/webp;base64,${blur.toString("base64")}`,
  };
  rows.push({ key, rel, originalBytes, bytes: buf.length, quality, dims: `${meta.width}×${meta.height}`, budget });
}

/* Emblem: used exactly as supplied. Only resized (never recoloured/stretched) and re-encoded near-losslessly. */
if (logoSrc) {
  const original = fs.statSync(logoSrc).size;
  const buf = await sharp(logoSrc).resize({ width: 512, withoutEnlargement: true }).webp({ quality: 92, effort: 6 }).toBuffer();
  fs.writeFileSync(path.join(OUT, "brand/sru-logo.webp"), buf);
  const meta = await sharp(buf).metadata();
  manifest["sru-logo"] = { src: "/images/brand/sru-logo.webp", width: meta.width, height: meta.height, bytes: buf.length, originalBytes: original };
  rows.push({ key: "sru-logo", rel: "brand/sru-logo.webp", originalBytes: original, bytes: buf.length, quality: 92, dims: `${meta.width}×${meta.height}`, budget: "-" });

  // App icons & favicon, derived from the emblem with a plain resize on its own white background.
  fs.mkdirSync(path.join(ROOT, "src/app"), { recursive: true });
  const icon = (size) => sharp(logoSrc).resize(size, size, { kernel: "lanczos3" }).png({ compressionLevel: 9 }).toBuffer();
  fs.writeFileSync(path.join(ROOT, "src/app/icon.png"), await icon(192));
  fs.writeFileSync(path.join(ROOT, "src/app/apple-icon.png"), await icon(180));
  const png48 = await icon(48);
  // favicon.ico: ICO container wrapping one PNG image (supported by all current browsers)
  const head = Buffer.alloc(22);
  head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(1, 4);
  head[6] = 48; head[7] = 48; head.writeUInt16LE(1, 10); head.writeUInt16LE(32, 12);
  head.writeUInt32LE(png48.length, 14); head.writeUInt32LE(22, 18);
  fs.writeFileSync(path.join(ROOT, "src/app/favicon.ico"), Buffer.concat([head, png48]));
}

fs.writeFileSync(path.join(ROOT, "src/config/asset-manifest.generated.json"), JSON.stringify(manifest, null, 1) + "\n");

const kb = (n) => (n / 1024).toFixed(0);
const totalO = rows.reduce((a, r) => a + r.originalBytes, 0);
const totalN = rows.reduce((a, r) => a + r.bytes, 0);
let md = `# Image optimisation report\n\nGenerated by \`scripts/optimize-images.mjs\` (sharp, WebP). Originals are source PNGs/WebP supplied by SRU and are not committed.\n\n`;
md += `| Asset | Output | Dimensions | Original | Optimised | Saved | WebP quality | Budget |\n|---|---|---|---:|---:|---:|---|---:|\n`;
for (const r of rows) md += `| ${r.key} | \`public/images/${r.rel}\` | ${r.dims} | ${kb(r.originalBytes)} KB | ${kb(r.bytes)} KB | ${Math.round((1 - r.bytes / r.originalBytes) * 100)}% | ${r.quality} | ${r.budget === "-" ? "-" : r.budget + " KB"} |\n`;
md += `| **Total (${rows.length} files)** | | | **${(totalO / 1048576).toFixed(1)} MB** | **${(totalN / 1048576).toFixed(2)} MB** | **${Math.round((1 - totalN / totalO) * 100)}%** | | |\n`;
md += `\nAt runtime \`next/image\` additionally serves per-device AVIF/WebP variants through \`/_next/image\`, so visitors download only the width they need.\n`;
fs.mkdirSync(path.join(ROOT, "docs"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "docs/image-optimization-report.md"), md);
console.log(md);
