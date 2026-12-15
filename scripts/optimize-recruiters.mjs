/**
 * Recruiter logo pipeline.  Usage: node scripts/optimize-recruiters.mjs <dir-with-supplied-logos>
 * Reads the supplied logo files (matched by normalised name, so spaces / curly apostrophes / mangled unicode are safe),
 * trims empty padding (transparent or pure white), converts to real WebP (alpha preserved, never stretched or recoloured),
 * keeps Airtel as its original SVG, and writes public/images/recruiters/* plus src/config/recruiter-logos.generated.json
 * (intrinsic width/height used by next/image).  The source archive is never copied into the repo.
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const sharp = require("sharp");

const src = process.argv[2];
if (!src) throw new Error("usage: node scripts/optimize-recruiters.mjs <dir>");
const out = path.resolve("public/images/recruiters");
fs.mkdirSync(out, { recursive: true });

// [match (normalised: lowercase letters/digits only), output file]
const MAP = [
  ["accenture", "accenture.webp"],
  ["adani", "adani.webp"],
  ["airtel", "airtel.svg"],
  ["capgemini", "capgemini.webp"],
  ["relianceindustries", "reliance-industries.webp"],
  ["toyota", "toyota.webp"],
  ["vedanta", "vedanta.webp"],
  ["drreddy", "dr-reddys.webp"], // "Dr. Reddy’s" arrives as "Dr. Reddy#U2019s" in some archives
  ["ultratechcement", "ultratech-cement.webp"],
  ["johndeere", "john-deere.webp"],
  ["apollopharmacy", "apollo-pharmacy.webp"],
];
const norm = (f) => path.parse(f).name.normalize("NFKD").toLowerCase().replace(/u2019/g, "").replace(/[^a-z0-9]/g, "").replace(/s$/, (m, o, s) => (s.startsWith("drreddy") ? "" : m));
const files = fs.readdirSync(src);
const manifest = {};
let before = 0, after = 0;

for (const [key, outName] of MAP) {
  const file = files.find((f) => norm(f).startsWith(key));
  if (!file) throw new Error(`missing logo for ${key}`);
  const input = path.join(src, file);
  const outPath = path.join(out, outName);
  before += fs.statSync(input).size;

  if (outName.endsWith(".svg")) {
    const svg = fs.readFileSync(input, "utf8");
    if (/<script|\son(load|click|error|mouse\w*|focus)\s*=|<foreignObject/i.test(svg)) throw new Error("unsafe SVG");
    // Tighten the viewBox to the artwork (render → trim → map back). The vector shapes themselves are untouched.
    const vb = svg.match(/viewBox="([\d.\s-]+)"/);
    if (!vb) throw new Error("Airtel SVG has no viewBox");
    const [vx, vy, vw, vh] = vb[1].trim().split(/\s+/).map(Number);
    const scale = 4;
    const r = await sharp(Buffer.from(svg), { density: 72 * scale }).png().toBuffer({ resolveWithObject: true });
    const t = await sharp(r.data).trim({ threshold: 8 }).toBuffer({ resolveWithObject: true });
    const k = vw / r.info.width;
    const m = 2 * k * scale; // 2px breathing room
    const nx = vx + (-t.info.trimOffsetLeft) * k - m / scale, ny = vy + (-t.info.trimOffsetTop) * k - m / scale;
    const nw = t.info.width * k + (2 * m) / scale, nh = t.info.height * k + (2 * m) / scale;
    const f = (n) => +n.toFixed(2);
    const tightened = svg
      .replace(/viewBox="[^"]*"/, `viewBox="${f(nx)} ${f(ny)} ${f(nw)} ${f(nh)}"`)
      .replace(/(<svg[^>]*?\s)width="[^"]*"/, `$1width="${f(nw)}"`)
      .replace(/(<svg[^>]*?\s)height="[^"]*"/, `$1height="${f(nh)}"`);
    fs.writeFileSync(outPath, tightened);
    manifest[outName] = { width: Math.round(nw), height: Math.round(nh) };
    after += fs.statSync(outPath).size;
    continue;
  }

  const meta = await sharp(input).metadata();
  // Trim padding: transparent where an alpha channel exists, otherwise near-white.
  let img = sharp(input).rotate();
  const trimmed = await (meta.hasAlpha ? img.trim({ threshold: 8 }) : img.trim({ background: "#ffffff", threshold: 14 })).toBuffer({ resolveWithObject: true });
  const pad = 2;
  // Limit to 2x the largest rendered size (≈ 240×76 css px) – sharp enough for retina, no upscaling.
  const buf = await sharp(trimmed.data)
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 255, g: 255, b: 255, alpha: 0 } })
    .resize({ width: 480, height: 200, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 92, alphaQuality: 100, effort: 6, smartSubsample: false })
    .toBuffer({ resolveWithObject: true });
  fs.writeFileSync(outPath, buf.data);
  manifest[outName] = { width: buf.info.width, height: buf.info.height };
  after += buf.data.length;
  console.log(outName.padEnd(26), `${meta.width}x${meta.height} → ${buf.info.width}x${buf.info.height}`, `${(fs.statSync(input).size / 1024).toFixed(0)}KB → ${(buf.data.length / 1024).toFixed(1)}KB`);
}
fs.writeFileSync("src/config/recruiter-logos.generated.json", JSON.stringify(manifest, null, 2) + "\n");
console.log(`total ${(before / 1024).toFixed(0)}KB → ${(after / 1024).toFixed(0)}KB`);
console.log(manifest["airtel.svg"]);
