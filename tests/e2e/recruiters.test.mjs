/** Recruiter logo wall + disclaimer clean-up checks.  BASE_URL=http://localhost:3100 node tests/e2e/recruiters.test.mjs */
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const BASE = process.env.BASE_URL || "http://localhost:3100";
const results = [];
const check = (n, ok, d = "") => { results.push(!!ok); console.log(`${ok ? "PASS" : "FAIL"}  ${n}${ok ? "" : d ? "  →  " + d : ""}`); };
const NAMES = ["Accenture", "Adani", "Airtel", "Capgemini", "Reliance Industries", "Toyota", "Vedanta", "Dr. Reddy’s Laboratories", "UltraTech Cement", "John Deere", "Apollo Pharmacy"];
const browser = await chromium.launch();

for (const [w, h] of [[360, 740], [390, 844], [430, 932], [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  const errors = [], failed = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("response", (r) => r.status() >= 400 && failed.push(r.url()));
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.locator("#recruiters-title").scrollIntoViewIfNeeded();
  await page.waitForTimeout(1200);
  const d = await page.evaluate(() => {
    const cards = [...document.querySelectorAll(".recruiter-card")];
    const imgs = cards.map((c) => c.querySelector("img"));
    const wall = document.querySelector(".recruiter-wall").getBoundingClientRect();
    const rows = {};
    cards.forEach((c) => { const r = c.getBoundingClientRect(); (rows[Math.round(r.top)] ||= []).push(r); });
    const rowList = Object.values(rows).map((r) => ({ n: r.length, left: Math.min(...r.map((x) => x.left)), right: Math.max(...r.map((x) => x.right)) }));
    const wallMid = wall.left + wall.width / 2;
    return {
      n: cards.length, alts: imgs.map((i) => i.alt),
      broken: imgs.filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.alt),
      rows: rowList.map((r) => r.n), centred: rowList.every((r) => Math.abs((r.left + r.right) / 2 - wallMid) <= 2),
      distorted: imgs.filter((i) => Math.abs((i.getBoundingClientRect().width / i.getBoundingClientRect().height) / (i.naturalWidth / i.naturalHeight) - 1) > 0.04).map((i) => i.alt),
      outside: cards.some((c, k) => { const a = c.getBoundingClientRect(), b = imgs[k].getBoundingClientRect(); return b.left < a.left || b.right > a.right || b.top < a.top || b.bottom > a.bottom; }),
      ow: document.documentElement.scrollWidth - innerWidth,
      heading: document.getElementById("recruiters-title").textContent.replace(/\s+/g, " ").trim(),
      body: document.body.innerText,
      sizes: imgs.map((i) => Math.round(i.getBoundingClientRect().height)),
    };
  });
  check(`${w}px: 11 logo cards, none empty`, d.n === 11 && d.alts.every((a) => a.length > 3), `${d.n}`);
  check(`${w}px: all logo assets load (no broken images)`, d.broken.length === 0, d.broken.join());
  check(`${w}px: aspect ratios preserved`, d.distorted.length === 0, d.distorted.join());
  check(`${w}px: logos stay inside their cards`, !d.outside);
  check(`${w}px: every row centred (rows ${d.rows.join("+")})`, d.centred);
  if (w >= 1024) check(`${w}px: six logos then five`, JSON.stringify(d.rows) === "[6,5]", JSON.stringify(d.rows));
  if (w === 768) check("768px: four per row", d.rows[0] === 4, JSON.stringify(d.rows));
  check(`${w}px: no horizontal scroll`, d.ow <= 0, String(d.ow));
  check(`${w}px: heading is OUR RECRUITERS`, d.heading === "Our Recruiters", d.heading);
  check(`${w}px: old heading, implementation note and disclaimers gone`, !/reported by the university|Logos are shown only after|Selected visuals are illustrative|Illustrative image|not an actual SRU/i.test(d.body));
  check(`${w}px: concise placement qualifier kept (batch year, outcomes vary)`, /2024 batch\. Outcomes vary/i.test(d.body));
  check(`${w}px: no console errors / failed requests`, errors.length === 0 && failed.length === 0, [...errors, ...failed].join(" | "));
  if (w === 1440) {
    for (const n of NAMES) check(`Logo alt present: ${n}`, d.alts.includes(`${n} logo`));
    check("Lazy-loaded (not preloaded) logos", await page.$$eval(".recruiter-card img", (i) => i.every((x) => x.loading === "lazy")));
    check("No logo preload links in head", (await page.$$eval('link[rel="preload"][as="image"]', (l) => l.filter((x) => x.href.includes("recruiters")).length)) === 0);
    const before = await page.$eval(".recruiter-card", (e) => e.getBoundingClientRect().top);
    await page.hover(".recruiter-card"); await page.waitForTimeout(450);
    const after = await page.$eval(".recruiter-card", (e) => ({ t: e.getBoundingClientRect().top, b: getComputedStyle(e).borderColor }));
    check("Hover lifts card 2–3px and changes border", before - after.t >= 2 && before - after.t <= 4 && after.b !== "rgb(234, 228, 220)", JSON.stringify({ before, after }));
    const first = await page.$eval(".recruiter-card", (e) => { const r = e.getBoundingClientRect(); return { h: r.height, br: getComputedStyle(e).borderRadius }; });
    check("Card height 100–115px, radius 12–16px", first.h >= 100 && first.h <= 115 && parseInt(first.br) >= 12 && parseInt(first.br) <= 16, JSON.stringify(first));
    const f = await page.request.get(BASE + "/photography");
    check("Footer 'Photography information' page exists", f.status() === 200 && (await page.$$eval("footer a", (a) => a.some((x) => x.getAttribute("href") === "/photography"))));
  }
  await ctx.close();
}
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.locator("#recruiters-title").scrollIntoViewIfNeeded(); await page.waitForTimeout(800);
  const t = await page.$eval(".recruiter-card", (e) => getComputedStyle(e).transitionDuration);
  await page.hover(".recruiter-card"); await page.waitForTimeout(100);
  const tr = await page.$eval(".recruiter-card", (e) => getComputedStyle(e).transform);
  check("Reduced motion: no hover movement", tr === "none" || tr === "matrix(1, 0, 0, 1, 0, 0)", tr + " / " + t);
  await ctx.close();
}
await browser.close();
const bad = results.filter((r) => !r).length;
console.log(`\n${results.length - bad}/${results.length} checks passed`);
process.exit(bad ? 1 : 0);
