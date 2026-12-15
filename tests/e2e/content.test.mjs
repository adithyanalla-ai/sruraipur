/** Content clean-up + contact link checks.  BASE_URL=http://localhost:3100 node tests/e2e/content.test.mjs */
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const BASE = process.env.BASE_URL || "http://localhost:3100";
const results = [];
const check = (n, ok, d = "") => { results.push(!!ok); console.log(`${ok ? "PASS" : "FAIL"}  ${n}${ok ? "" : d ? "  →  " + d : ""}`); };
const GONE = [
  /University-reported figures\. Subject to confirmation/i,
  /Placement figures are university-reported and indicative of past batches/i,
  /Highest-package figures describe a past batch/i,
  /Scholarship availability and eligibility are subject to university policies/i,
  /No scholarship percentage or amount is promised/i,
  /Availability of specific labs, workspaces and support services/i,
  /Ask us for the recognition and approval status/i,
  /Names as reported by the university/i,
];
const browser = await chromium.launch();
for (const [w, h] of [[360, 740], [390, 844], [430, 932], [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  const errors = [], failed = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("response", (r) => r.status() >= 400 && failed.push(r.url()));
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  const H = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += 700) { await page.evaluate((y) => scrollTo(0, y), y); await page.waitForTimeout(40); }
  await page.waitForTimeout(500);
  const d = await page.evaluate(() => {
    const txt = document.body.innerText;
    const empties = [...document.querySelectorAll("main p, footer p")].filter((p) => !p.textContent.trim() && !p.querySelector("img,svg")).length;
    const lone = [...document.querySelectorAll("main *")].filter((e) => e.children.length === 0 && e.textContent.trim() === "*" && !e.closest("label") && !/required/.test(e.parentElement.textContent)).length;
    const ig = document.querySelector('footer a[href="https://www.instagram.com/sruraipurofficial/"]');
    const mail = document.querySelector('footer a[href="mailto:sruraipurofficial@gmail.com"]');
    const igR = ig?.getBoundingClientRect(), mR = mail?.getBoundingClientRect();
    return {
      txt, empties, lone, ow: document.documentElement.scrollWidth - innerWidth,
      ig: ig && { text: ig.textContent.trim(), target: ig.target, rel: ig.rel, label: ig.getAttribute("aria-label"), hasIcon: !!ig.querySelector("svg.lucide-instagram"), left: igR.left, h: igR.height },
      mail: mail && { text: mail.textContent.trim(), hasIcon: !!mail.querySelector("svg.lucide-mail"), left: mR.left, h: mR.height },
      globeLink: !![...document.querySelectorAll("footer a")].find((a) => a.textContent.trim() === "sruraipur.ac.in"),
      parentsCards: document.querySelectorAll("#parents ul > li").length,
      stats: document.querySelectorAll("#placements dl > div").length,
    };
  });
  check(`${w}px: five long statements (and recruiter note) removed`, GONE.every((re) => !re.test(d.txt)), GONE.filter((re) => re.test(d.txt)).join(" | "));
  check(`${w}px: concise source attribution under stats`, /Source: university-reported figures\./.test(d.txt));
  check(`${w}px: placements qualifier is concise`, /2024 batch\. Outcomes vary/.test(d.txt));
  check(`${w}px: scholarships say "Eligibility criteria apply"`, /Eligibility criteria apply/.test(d.txt));
  check(`${w}px: no empty paragraphs, no stray asterisks`, d.empties === 0 && d.lone === 0 && !/₹[\d.]+ LPA\s*\*/.test(d.txt), JSON.stringify({ e: d.empties, l: d.lone }));
  check(`${w}px: parents grid has 6 cards, placements 2 stats`, d.parentsCards === 6 && d.stats === 2, `${d.parentsCards}/${d.stats}`);
  check(`${w}px: Instagram link correct (text, new tab, rel, label, lucide icon)`, d.ig && d.ig.text === "@sruraipurofficial" && d.ig.target === "_blank" && /noopener/.test(d.ig.rel) && /noreferrer/.test(d.ig.rel) && /Instagram/.test(d.ig.label) && d.ig.hasIcon, JSON.stringify(d.ig));
  check(`${w}px: email link correct with icon, aligned with Instagram`, d.mail && d.mail.text === "sruraipurofficial@gmail.com" && d.mail.hasIcon && Math.abs(d.mail.left - d.ig.left) <= 1 && d.ig.h >= 18, JSON.stringify([d.mail, d.ig]));
  check(`${w}px: old sruraipur.ac.in contact link gone`, !d.globeLink);
  check(`${w}px: no horizontal scroll, 11 logos, no console errors/failed requests`, d.ow <= 0 && (await page.$$(".recruiter-card img")).length === 11 && errors.length === 0 && failed.length === 0, JSON.stringify({ ow: d.ow, errors, failed }));
  if (w === 1440) {
    const href = await page.getAttribute('footer a[href*="instagram.com"]', "href");
    check("Instagram href is the exact official profile URL", href === "https://www.instagram.com/sruraipurofficial/", href);
    const ld = await page.$$eval('script[type="application/ld+json"]', (s) => s.map((x) => x.textContent).join(""));
    check("Structured data keeps official university site URL", ld.includes("https://sruraipur.ac.in/"));
    check("Privacy page shows the admissions email", (await (await page.request.get(BASE + "/privacy")).text()).includes("sruraipurofficial@gmail.com"));
  }
  await ctx.close();
}
await browser.close();
const bad = results.filter((r) => !r).length;
console.log(`\n${results.length - bad}/${results.length} checks passed`);
process.exit(bad ? 1 : 0);
