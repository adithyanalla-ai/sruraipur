/**
 * Generates public/images/brand/og-image.jpg (1200x630 social share card) from the optimised hero photo and the emblem.
 *   node scripts/generate-og.mjs <dir-containing-montserrat-600.woff-and-800.woff>
 * Montserrat WOFF files are only needed to render the card text; they are not shipped with the site.
 */
import fs from "node:fs";
import path from "node:path";
import React from "react";
import sharp from "sharp";
import { ImageResponse } from "next/dist/compiled/@vercel/og/index.node.js";

const fontDir = process.argv[2];
if (!fontDir) {
  console.error("Usage: node scripts/generate-og.mjs <font-dir>");
  process.exit(1);
}
const root = process.cwd();
const dataUri = (buf, mime) => `data:${mime};base64,${buf.toString("base64")}`;
const hero = await sharp(path.join(root, "public/images/hero/hero-campus.webp")).resize(900, 900, { fit: "cover", position: "left" }).jpeg({ quality: 82 }).toBuffer();
const logo = await sharp(path.join(root, "public/images/brand/sru-logo.webp")).resize(120, 120).png().toBuffer();
const h = React.createElement;
const col = (style, ...kids) => h("div", { style: { display: "flex", flexDirection: "column", ...style } }, ...kids);

const card = col(
  { width: "100%", height: "100%", background: "#FFFBF5", fontFamily: "Montserrat" },
  h(
    "div",
    { style: { display: "flex", width: "100%", height: "100%", padding: 56, gap: 40, alignItems: "center" } },
    col(
      { flex: 1, justifyContent: "space-between", height: "100%" },
      h("div", { style: { display: "flex", alignItems: "center", gap: 18 } },
        h("img", { src: dataUri(logo, "image/png"), width: 84, height: 84 }),
        col({ color: "#C92026", fontWeight: 800, fontSize: 21, letterSpacing: 2, lineHeight: 1.15 }, h("div", {}, "SHRI RAWATPURA"), h("div", {}, "SARKAR UNIVERSITY")),
      ),
      col(
        {},
        h("div", { style: { fontSize: 22, fontWeight: 600, letterSpacing: 5, color: "#C92026" } }, "ADMISSIONS 2027"),
        col({ marginTop: 18, fontSize: 60, fontWeight: 800, lineHeight: 1.04, letterSpacing: -2, color: "#171D2B" }, h("div", {}, "Your Ambition."), h("div", { style: { color: "#E2501F" } }, "Our Commitment.")),
      ),
      h("div", { style: { display: "flex", alignItems: "center", gap: 16 } },
        h("div", { style: { width: 120, height: 10, borderRadius: 5, background: "linear-gradient(90deg,#F58220,#C92026)" } }),
        h("div", { style: { fontSize: 22, fontWeight: 600, color: "#667085" } }, "Raipur, Chhattisgarh"),
      ),
    ),
    h("div", { style: { display: "flex", position: "relative", width: 430, height: 518, borderRadius: "215px 215px 28px 28px", overflow: "hidden", border: "5px solid #E2501F" } },
      h("img", { src: dataUri(hero, "image/jpeg"), width: 430, height: 518, style: { objectFit: "cover" } }),
      h("div", { style: { position: "absolute", bottom: 14, right: 26, fontSize: 13, fontWeight: 600, color: "#fff", background: "rgba(23,29,43,0.55)", padding: "5px 12px", borderRadius: 20, letterSpacing: 1 } }, "ILLUSTRATIVE IMAGE"),
    ),
  ),
);

const res = new ImageResponse(card, {
  width: 1200,
  height: 630,
  fonts: [
    { name: "Montserrat", data: fs.readFileSync(path.join(fontDir, "mont600.woff")), weight: 600, style: "normal" },
    { name: "Montserrat", data: fs.readFileSync(path.join(fontDir, "mont800.woff")), weight: 800, style: "normal" },
  ],
});
const png = Buffer.from(await res.arrayBuffer());
const out = path.join(root, "public/images/brand/og-image.jpg");
await sharp(png).jpeg({ quality: 86, mozjpeg: true }).toFile(out);
console.log("wrote", out, fs.statSync(out).size, "bytes");
