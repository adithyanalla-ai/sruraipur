// Run: npm run check:assets  – shows which real university assets are present and which slots are still empty.
import fs from "node:fs";
const has = (d, b, exts) => exts.some((e) => fs.existsSync(`public/${d}/${b}.${e}`));
const img = ["webp", "jpg", "jpeg", "png"];
const rows = [
  ["Emblem (public/brand/sru-emblem.svg|png|webp)", has("brand", "sru-emblem", ["svg", "png", "webp"])],
  ["Hero campus photo (public/campus/hero.*)", has("campus", "hero", img)],
  ["Student photo, optional (public/campus/students.*)", has("campus", "students", img)],
  ...["campus", "library", "classrooms", "labs", "sports", "activities", "cultural", "transport", "hostel"].map((k) => [`Gallery: public/campus/${k}.*`, has("campus", k, img)]),
  ["Innovation photo (public/innovation/innovation.*)", has("innovation", "innovation", img)],
];
for (const [n, ok] of rows) console.log(`${ok ? "✔" : "✘"}  ${n}`);
console.log("\nEnv:", ["NEXT_PUBLIC_WHATSAPP_NUMBER", "GOOGLE_SHEETS_WEBHOOK_URL", "LEAD_WEBHOOK_URLS", "RESEND_API_KEY", "NEXT_PUBLIC_SITE_URL"].map((k) => `${process.env[k] ? "✔" : "✘"} ${k}`).join("\n     "));
