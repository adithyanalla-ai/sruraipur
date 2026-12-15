/**
 * SRU news ticker, Admissions Open label and disclaimer checks. Formspree is never contacted here.
 *   BASE_URL=http://localhost:3100 node tests/e2e/ticker.test.mjs
 */
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const BASE = process.env.BASE_URL || "http://localhost:3100";
const results = [];
const check = (name, ok, detail = "") => {
  results.push(Boolean(ok));
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : detail ? "  →  " + detail : ""}`);
};
const browser = await chromium.launch();
const open = async (viewport, opts = {}) => {
  const ctx = await browser.newContext({ viewport, ...opts });
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.mouse.move(700, 600);
  return { page, ctx };
};
const play = (page) => page.$eval(".ticker-track", (e) => getComputedStyle(e).animationPlayState);

const TICKER = [
  ["Admissions Open 2027 — Explore Your Future at SRU", "enquire"],
  ["Explore 100+ Academic Programs Across Multiple Disciplines", "programs"],
  ["Merit-Based Scholarship Opportunities — Enquire Now", "scholarships"],
  ["Discover Our 65-Acre Residential Campus in Raipur", "campus"],
  ["Get Personalised Admission Guidance on Courses, Fees & Eligibility", "enquiry-form"],
  ["Explore Placement Assistance and Career Development Opportunities", "placements"],
];

for (const [w, h] of [[360, 740], [390, 844], [430, 932], [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080]]) {
  const { page, ctx } = await open({ width: w, height: h });
  const g = await page.evaluate(() => {
    const t = document.querySelector(".ticker").getBoundingClientRect();
    const hd = document.querySelector("header");
    const n = hd.querySelectorAll(".container-x")[1].getBoundingClientRect();
    const logo = hd.querySelector('img[alt*="emblem"]').getBoundingClientRect();
    return {
      tTop: t.top, tH: t.height, nTop: n.top, nH: n.height, hdH: hd.getBoundingClientRect().height,
      logoTop: logo.top, logoBottom: logo.bottom, ow: document.documentElement.scrollWidth - innerWidth,
      h1Top: document.querySelector("#top h1").getBoundingClientRect().top, hdBottom: hd.getBoundingClientRect().bottom,
    };
  });
  const mobile = w < 640;
  check(`${w}px: ticker at top, ${g.tH}px high`, g.tTop === 0 && (mobile ? g.tH >= 30 && g.tH <= 34 : g.tH >= 36 && g.tH <= 40), JSON.stringify(g));
  check(`${w}px: nav row directly beneath ticker, logo contained`, Math.abs(g.nTop - g.tH) <= 1 && g.logoTop >= g.nTop && g.logoBottom <= g.nTop + g.nH + 1, JSON.stringify(g));
  check(`${w}px: header = ticker + nav; no horizontal scroll; hero below header`, Math.abs(g.hdH - g.tH - g.nH) <= 2 && g.ow <= 0 && g.h1Top >= g.hdBottom, JSON.stringify(g));
  const moved = await page.evaluate(async () => {
    const el = document.querySelector(".ticker-track");
    const a = getComputedStyle(el).transform;
    await new Promise((r) => setTimeout(r, 900));
    return a !== getComputedStyle(el).transform;
  });
  check(`${w}px: ticker scrolls`, moved);
  const txt = await page.evaluate(() => document.body.innerText);
  check(`${w}px: no per-image disclaimer text`, !/not an actual SRU facility|Illustrative image/i.test(txt));
  if (w === 1440 || w === 390) {
    check(`${w}px: Admissions Open 2027 label + status dot`, (await page.textContent("#top .status-label")).includes("Admissions Open 2027") && !!(await page.$("#top .status-label .status-dot")));
    check(`${w}px: concise note under gallery`, (await page.textContent("#campus")).includes("Selected visuals are illustrative representations."));
    check(`${w}px: final CTA says Admissions Open 2027`, (await page.textContent("#final-title >> xpath=ancestor::div[1]")).includes("Admissions Open 2027"));
  }
  await ctx.close();
}

{
  const { page, ctx } = await open({ width: 1440, height: 900 });
  const links = await page.$$eval('.ticker ul[aria-label="Announcements"] a', (a) => a.map((x) => x.textContent.trim()));
  check("Ticker lists the six approved announcements in order", JSON.stringify(links) === JSON.stringify(TICKER.map((t) => t[0])), JSON.stringify(links));
  check("'SRU Updates' label with megaphone icon", (await page.textContent(".ticker")).includes("SRU Updates") && !!(await page.$(".ticker svg.lucide-megaphone")));
  check("Duplicate copy hidden from assistive tech and tab order", (await page.$$('.ticker-dup[aria-hidden="true"] a[tabindex="-1"]')).length === 6);
  await page.hover(".ticker-viewport");
  check("Hover pauses", (await play(page)) === "paused");
  await page.mouse.move(700, 500);
  check("Mouse leave resumes", (await play(page)) === "running");
  await page.focus('.ticker ul[aria-label="Announcements"] a');
  check("Keyboard focus pauses", (await play(page)) === "paused");
  await page.evaluate(() => document.activeElement.blur());
  await page.click('.ticker button[aria-label="Pause announcements"]');
  await page.mouse.move(700, 500);
  check("Pause control pauses (aria-pressed=true)", (await play(page)) === "paused" && (await page.getAttribute(".ticker-control", "aria-pressed")) === "true");
  await page.click('.ticker button[aria-label="Resume announcements"]');
  await page.mouse.move(700, 500);
  check("Resume control restarts", (await play(page)) === "running");
  for (const [title, id] of TICKER) {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(800);
    await page.locator('.ticker ul[aria-label="Announcements"] a', { hasText: title }).first().focus();
    await page.keyboard.press("Enter");
    await page.waitForTimeout(1400);
    const r = await page.evaluate((id) => ({ top: document.getElementById(id).getBoundingClientRect().top, hb: document.querySelector("header").getBoundingClientRect().bottom, hash: location.hash }), id);
    check(`Ticker → #${id} lands just below the header`, r.hash === "#" + id && r.top >= r.hb - 2 && r.top < r.hb + 200, JSON.stringify(r));
  }
  // Nav-bar anchors still clear the taller header
  for (const [label, id] of [["About SRU", "about"], ["Programs", "programs"], ["Placements", "placements"], ["Campus Life", "campus"], ["Scholarships", "scholarships"]]) {
    await page.click(`header nav[aria-label="Primary"] >> text=${label}`);
    await page.waitForTimeout(1300);
    const r = await page.evaluate((id) => ({ top: document.getElementById(id).getBoundingClientRect().top, hb: document.querySelector("header").getBoundingClientRect().bottom }), id);
    check(`Nav "${label}" clears combined header`, r.top >= r.hb - 2 && r.top < r.hb + 200, JSON.stringify(r));
  }
  await page.click("header button.btn-primary");
  check("Enquiry modal shows Admissions Open 2027", (await page.textContent('[role="dialog"] .status-label')).includes("Admissions Open 2027"));
  await ctx.close();
}

{
  const { page, ctx } = await open({ width: 390, height: 844 }, { hasTouch: true });
  await page.click('button[aria-label="Open menu"]');
  const r = await page.evaluate(() => ({ top: document.getElementById("mobile-menu").getBoundingClientRect().top, hb: document.querySelector("header").getBoundingClientRect().bottom }));
  check("Mobile menu opens flush below ticker + nav", Math.abs(r.top - r.hb) <= 2, JSON.stringify(r));
  await page.click('nav[aria-label="Mobile primary"] >> text=Scholarships');
  await page.waitForTimeout(1300);
  const s = await page.evaluate(() => ({ top: document.getElementById("scholarships").getBoundingClientRect().top, hb: document.querySelector("header").getBoundingClientRect().bottom }));
  check("Mobile anchor clears combined header", s.top >= s.hb - 2 && s.top < s.hb + 160, JSON.stringify(s));
  await ctx.close();
}

{
  const { page, ctx } = await open({ width: 1440, height: 900 }, { reducedMotion: "reduce" });
  check("Reduced motion: ticker static; duplicate + pause control hidden",
    (await page.$eval(".ticker-track", (e) => getComputedStyle(e).animationName)) === "none" && !(await page.isVisible(".ticker-control")) && !(await page.isVisible(".ticker-dup")));
  await ctx.close();
}

await browser.close();
const bad = results.filter((r) => !r).length;
console.log(`\n${results.length - bad}/${results.length} checks passed`);
process.exit(bad ? 1 : 0);
