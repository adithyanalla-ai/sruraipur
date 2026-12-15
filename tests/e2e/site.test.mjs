/**
 * End-to-end checks for the SRU admissions page. Formspree is INTERCEPTED: no real submission is ever made and no
 * real student data is used. Run against a production build:
 *
 *   npm run build && npx next start -p 3100 &
 *   BASE_URL=http://localhost:3100 node tests/e2e/site.test.mjs
 *
 * Requires Playwright (not a project dependency): `require('playwright')` must resolve, e.g. via a global install.
 */
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const BASE = process.env.BASE_URL || "http://localhost:3100";
const FORMSPREE = "https://formspree.io/f/xvkrrwbe";
const results = [];
const check = (name, ok, detail = "") => {
  results.push({ name, ok: Boolean(ok), detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : detail ? "  →  " + detail : ""}`);
};

const browser = await chromium.launch();
const newPage = async (viewport = { width: 1440, height: 900 }, url = "/", opts = {}) => {
  const ctx = await browser.newContext({ viewport, ...opts });
  const page = await ctx.newPage();
  const sent = [];
  let mode = "ok";
  await page.route(FORMSPREE, async (route) => {
    const req = route.request();
    sent.push({ headers: req.headers(), body: JSON.parse(req.postData() || "{}"), method: req.method() });
    if (mode === "ok") return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true, next: "/thanks" }) });
    if (mode === "500") return route.fulfill({ status: 500, contentType: "text/html", body: "<h1>oops</h1>" });
    if (mode === "422") return route.fulfill({ status: 422, contentType: "application/json", body: JSON.stringify({ errors: [{ message: "bad" }] }) });
    if (mode === "slow") { await new Promise((r) => setTimeout(r, 1200)); return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true }) }); }
    return route.abort("failed");
  });
  const consoleLogs = [];
  page.on("console", (m) => consoleLogs.push(m.text()));
  await page.goto(BASE + url, { waitUntil: "networkidle" });
  return { page, ctx, sent, setMode: (m) => (mode = m), consoleLogs };
};

const fillMain = async (page, prefix = "main", over = {}) => {
  const v = { name: "Test Student", mobile: "98765 43210", state: "Chhattisgarh", city: "Raipur", qual: "Passed Class 12 – Science (PCM)", program: "B.Tech", ...over };
  await page.fill(`#${prefix}-name`, v.name);
  await page.fill(`#${prefix}-mobile`, v.mobile);
  if (await page.$(`#${prefix}-state`)) await page.selectOption(`#${prefix}-state`, v.state);
  if (await page.$(`#${prefix}-city`)) await page.fill(`#${prefix}-city`, v.city);
  await page.selectOption(`#${prefix}-qual`, v.qual);
  await page.selectOption(`#${prefix}-program`, v.program);
};
const waitStarted = (page) => page.waitForTimeout(2700); // minimum fill time (anti-bot)

/* 1. Metadata, favicon, h1 */
{
  const { page, ctx } = await newPage();
  check("Title", (await page.title()) === "Admissions Open 2027 | SRU Raipur | Shri Rawatpura Sarkar University", await page.title());
  check("Meta description", (await page.getAttribute('meta[name="description"]', "content"))?.includes("Explore academic programs, scholarship opportunities, campus life"));
  check("Canonical", !!(await page.getAttribute('link[rel="canonical"]', "href")));
  check("OG image", (await page.getAttribute('meta[property="og:image"]', "content"))?.includes("/images/brand/og-image.jpg"));
  check("Favicon link present", (await page.$$('link[rel~="icon"]')).length > 0);
  check("Exactly one H1", (await page.$$("h1")).length === 1);
  check("JSON-LD CollegeOrUniversity", (await page.$$eval('script[type="application/ld+json"]', (s) => s.map((x) => x.textContent).join(""))).includes("CollegeOrUniversity"));
  for (const p of ["/icon.png", "/apple-icon.png", "/favicon.ico", "/images/brand/og-image.jpg", "/robots.txt", "/sitemap.xml", "/privacy", "/terms"]) {
    const r = await page.request.get(BASE + p);
    check(`GET ${p} is 200`, r.status() === 200, String(r.status()));
  }
  await ctx.close();
}

/* 2. All images load, no broken images, no horizontal scroll at every viewport, stats on one line */
for (const [w, h] of [[360, 740], [375, 812], [390, 844], [414, 896], [430, 932], [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080]]) {
  const { page, ctx } = await newPage({ width: w, height: h });
  const failed = [];
  page.on("response", (r) => { if (r.status() >= 400) failed.push(r.url()); });
  const H = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += 450) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(90); }
  await page.waitForTimeout(600);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(`${w}px: no horizontal scroll`, overflow <= 0, `overflow ${overflow}px`);
  const broken = await page.$$eval("img", (imgs) => imgs.filter((i) => i.complete && i.naturalWidth === 0 && i.currentSrc).map((i) => i.currentSrc));
  check(`${w}px: no broken images`, broken.length === 0, broken.join(", "));
  check(`${w}px: no failed requests`, failed.length === 0, failed.join(", "));
  const stat = await page.$$eval("section[aria-label='SRU at a glance'] dd", (els) => els.map((e) => { const s = e.querySelector("span[aria-hidden]"); const r = s.getBoundingClientRect(); return { h: r.height, fs: parseFloat(getComputedStyle(s).fontSize), right: r.right, vw: innerWidth }; }));
  check(`${w}px: stat numbers on a single line & inside viewport`, stat.length === 5 && stat.every((s) => s.h < s.fs * 1.5 && s.right <= s.vw), JSON.stringify(stat));
  const hero = await page.evaluate(() => {
    const h1 = document.querySelector("h1").getBoundingClientRect();
    const fr = document.querySelector("#top img").closest("div[class*='aspect']").getBoundingClientRect();
    const overlap = h1.right > fr.left && h1.left < fr.right && h1.bottom > fr.top && h1.top < fr.bottom;
    return { overlap, fs: parseFloat(getComputedStyle(document.querySelector("h1")).fontSize), h1w: h1.width };
  });
  check(`${w}px: hero headline does not overlap photo (font ${hero.fs.toFixed(0)}px)`, !hero.overlap);
  const fontOk = await page.evaluate(() => [...document.querySelectorAll("body, h1, h2, button, input, select")].every((e) => getComputedStyle(e).fontFamily.includes("Montserrat")));
  if (w === 1440) check("Montserrat is the font everywhere", fontOk);
  await ctx.close();
}

/* 3. Navigation + sticky header offset (desktop) */
{
  const { page, ctx } = await newPage();
  for (const [label, id] of [["About SRU", "about"], ["Programs", "programs"], ["Placements", "placements"], ["Campus Life", "campus"], ["Scholarships", "scholarships"]]) {
    await page.click(`header nav[aria-label="Primary"] >> text=${label}`);
    await page.waitForTimeout(1200);
    const { top, hb } = await page.evaluate((id) => ({ top: document.getElementById(id).getBoundingClientRect().top, hb: document.querySelector("header").getBoundingClientRect().bottom }), id);
    check(`Nav "${label}" lands below sticky header`, top >= hb - 2 && top < hb + 160, `section top ${top.toFixed(0)}, header bottom ${hb.toFixed(0)}`);
  }
  await page.evaluate(() => window.scrollTo(0, 600)); await page.waitForTimeout(300);
  const cls = await page.getAttribute("header", "class");
  check("Header turns translucent with border on scroll", /backdrop-blur/.test(cls) && /border-line/.test(cls));
  await ctx.close();
}

/* 4. Mobile nav + mobile conversion bar */
{
  const { page, ctx } = await newPage({ width: 390, height: 844 });
  check("Mobile bar visible (Explore Courses + Enquire Now)", (await page.isVisible('nav[aria-label="Quick actions"]')) && (await page.isVisible('nav[aria-label="Quick actions"] >> text=Enquire Now')));
  check("WhatsApp hidden when not configured (no broken link)", (await page.$$('a[href*="wa.me"]')).length === 0);
  await page.click('button[aria-label="Open menu"]');
  check("Mobile menu opens with 5 links", (await page.$$('nav[aria-label="Mobile primary"] a')).length === 5);
  await page.click('nav[aria-label="Mobile primary"] >> text=Programs');
  await page.waitForTimeout(1200);
  check("Mobile menu closes after navigation", (await page.$("#mobile-menu")) === null);
  const top = await page.evaluate(() => document.getElementById("programs").getBoundingClientRect().top);
  check("Mobile nav lands below header", top >= 60 && top < 200, String(top));
  await ctx.close();
}

/* 5. Hero CTAs + course explorer + auto-selection */
{
  const { page, ctx } = await newPage();
  await page.click("#top >> text=Talk to an Admission Counsellor");
  check("Hero counselling CTA opens dialog", await page.isVisible('[role="dialog"]'));
  check("Dialog is a counselling form", (await page.textContent('[role="dialog"]')).includes("Schedule a Counselling Call"));
  await page.keyboard.press("Escape");
  check("Escape closes dialog", !(await page.$('[role="dialog"]')));
  await page.click("#top >> text=Explore Programs"); await page.waitForTimeout(1200);
  check("Explore Programs scrolls to programs", await page.evaluate(() => document.getElementById("programs").getBoundingClientRect().top < 200));
  check("6 category cards shown", (await page.$$("#programs article")).length === 6);
  await page.click('#programs button[aria-pressed]:has-text("Pharmacy")');
  await page.waitForTimeout(700);
  check("Filter: Pharmacy shows one card", (await page.$$("#programs article")).length === 1);
  await page.click('#programs button:has-text("Other Academic Programs")'); await page.waitForTimeout(500);
  check("Filter: Other Academic Programs shows empty-state", (await page.textContent("#programs")).includes("being added"));
  await page.click('#programs button:has-text("All")'); await page.waitForTimeout(500);
  await page.fill("#course-search", "mca"); await page.waitForTimeout(1500);
  check("Search 'mca' shows Computer Applications only", (await page.$$("#programs article")).length === 1);
  await page.fill("#course-search", "");
  await page.waitForTimeout(500);
  const card = page.locator('#programs article:has-text("Engineering & Technology")');
  await card.locator('button:has-text("M.Tech")').click();
  await card.locator("text=Explore Program").click();
  check("Explore Program expands details", (await card.textContent()).includes("Master of Technology"));
  await card.locator("text=Enquire Now").click();
  check("Enquire Now opens dialog preselecting M.Tech", (await page.inputValue('[role="dialog"] select[id$="-program"]')) === "M.Tech");
  await page.keyboard.press("Escape");
  await ctx.close();
}

/* 6. Main form: validation, success, payload */
{
  const { page, ctx, sent, consoleLogs } = await newPage({ width: 1440, height: 900 }, "/?utm_source=meta&utm_medium=paid_social&utm_campaign=adm27&utm_content=reel1&utm_term=btech");
  await page.evaluate(() => document.getElementById("enquiry-form").scrollIntoView());
  await page.waitForTimeout(1200);
  await page.click('#enquiry-form button[type="submit"]');
  await page.waitForTimeout(600);
  const errs = await page.$$eval('#enquiry-form [role="alert"]', (e) => e.map((x) => x.textContent));
  check("Empty submit shows accessible errors", errs.length >= 6, errs.join("|"));
  check("Required indicators present", (await page.$$('#enquiry-form label span[aria-hidden="true"]')).length >= 6);
  check("No request sent on invalid form", sent.length === 0);
  await fillMain(page, "main", { mobile: "12345" });
  await page.check("#main-consent");
  await page.click('#enquiry-form button[type="submit"]');
  check("Invalid mobile rejected", (await page.textContent("#enquiry-form")).includes("valid 10-digit Indian mobile"));
  await fillMain(page, "main", { mobile: "+91 98765-43210" });
  await page.uncheck("#main-consent");
  await page.click('#enquiry-form button[type="submit"]');
  check("Consent required", (await page.textContent("#enquiry-form")).includes("tick the consent box"));
  check("Still no request sent", sent.length === 0);
  await page.check("#main-consent");
  await waitStarted(page);
  await page.dblclick('#enquiry-form button[type="submit"]');
  await page.waitForSelector("text=Thank you for your enquiry!");
  check("Double-click sends exactly one request", sent.length === 1, String(sent.length));
  const s = sent[0];
  check("Formspree POST with JSON + Accept headers", s.method === "POST" && s.headers["content-type"].includes("application/json") && s.headers["accept"].includes("application/json"));
  const b = s.body;
  check("Payload: enquiry_type admission_enquiry, source website", b.enquiry_type === "admission_enquiry" && b.source === "website");
  check("Payload: mobile normalised to +91XXXXXXXXXX", b.mobile_number === "+919876543210", b.mobile_number);
  check("Payload: student/program/state/city/qualification", b.student_name === "Test Student" && b.interested_program === "B.Tech" && b.state === "Chhattisgarh" && b.city_or_district === "Raipur" && b.qualification.includes("PCM"));
  check("Payload: admission_year + consent + version", b.admission_year === "2027" && b.consent === true && !!b.consent_text_version);
  check("Payload: UTM captured", b.utm_source === "meta" && b.utm_medium === "paid_social" && b.utm_campaign === "adm27" && b.utm_content === "reel1" && b.utm_term === "btech");
  check("Payload: page_url, timestamp, submission_id", b.page_url.includes("utm_source=meta") && !isNaN(Date.parse(b.submission_timestamp)) && /^SRU27-/.test(b.submission_id));
  check("Payload: honeypot _gotcha empty", b._gotcha === "");
  const successText = await page.textContent("#enquiry-form");
  check("Success message copy", successText.includes("Your admission enquiry has been received. Our admissions team will contact you regarding your selected program."));
  check("Success offers next actions", successText.includes("Explore additional programs"));
  const piiInLogs = consoleLogs.some((l) => l.includes("98765") || l.includes("Test Student"));
  check("No personal data in console logs", !piiInLogs);
  // UTM persists across navigation in the same session
  await page.goto(BASE + "/privacy"); await page.goto(BASE + "/");
  const attr = await page.evaluate(() => sessionStorage.getItem("sru_attr_v1"));
  check("UTM preserved for the session", attr && attr.includes("adm27"));
  await ctx.close();
}

/* 7. Failure recovery: 500, network error, 422; values preserved; retry reuses the submission id */
{
  const { page, ctx, sent, setMode } = await newPage();
  await page.evaluate(() => document.getElementById("enquiry-form").scrollIntoView());
  await fillMain(page);
  await page.check("#main-consent");
  await waitStarted(page);
  setMode("500");
  await page.click('#enquiry-form button[type="submit"]');
  await page.waitForSelector('#enquiry-form [role="alert"]:has-text("could not send")');
  check("500: error shown, NO success message", !(await page.textContent("#enquiry-form")).includes("Thank you for your enquiry"));
  check("500: details preserved", (await page.inputValue("#main-name")) === "Test Student" && (await page.inputValue("#main-mobile")) === "98765 43210");
  setMode("abort");
  await page.click('#enquiry-form button[type="submit"]');
  await page.waitForSelector("text=could not reach the server");
  check("Network failure: friendly error, no success", !(await page.textContent("#enquiry-form")).includes("Thank you for your enquiry"));
  setMode("422");
  await page.click('#enquiry-form button[type="submit"]');
  await page.waitForSelector("text=could not accept these details");
  setMode("ok");
  await page.click('#enquiry-form button[type="submit"]');
  await page.waitForSelector("text=Thank you for your enquiry!");
  const ids = new Set(sent.map((x) => x.body.submission_id));
  check("Retries reuse one submission_id (dedupe key)", sent.length === 4 && ids.size === 1, `${sent.length} requests, ${ids.size} ids`);
  await ctx.close();
}

/* 8. Slow submit: loading state + button disabled */
{
  const { page, ctx, setMode, sent } = await newPage();
  await page.evaluate(() => document.getElementById("enquiry-form").scrollIntoView());
  await fillMain(page); await page.check("#main-consent"); await waitStarted(page);
  setMode("slow");
  await page.click('#enquiry-form button[type="submit"]');
  await page.waitForTimeout(250);
  const btn = page.locator('#enquiry-form button[type="submit"]');
  check("Loading state: button disabled and says Submitting", (await btn.isDisabled()) && (await btn.textContent()).includes("Submitting"));
  await page.waitForSelector("text=Thank you for your enquiry!");
  check("Slow submit: one request", sent.length === 1);
  await ctx.close();
}

/* 9. Honeypot + too-fast submission */
{
  const { page, ctx, sent } = await newPage();
  await page.evaluate(() => document.getElementById("enquiry-form").scrollIntoView());
  await page.waitForTimeout(1500);
  await fillMain(page); await page.check("#main-consent");
  await page.click('#enquiry-form button[type="submit"]');
  await page.waitForTimeout(400);
  check("Too-fast submit is not sent", sent.length === 0 && (await page.textContent("#enquiry-form")).includes("review your details"), `sent=${sent.length}; ${(await page.textContent("#enquiry-form")).slice(0, 80)}`);
  await page.evaluate(() => { document.querySelector('input[name="_gotcha"]').value = "bot"; });
  await waitStarted(page);
  await page.click('#enquiry-form button[type="submit"]');
  await page.waitForTimeout(400);
  check("Honeypot-filled submit sends nothing", sent.length === 0);
  await ctx.close();
}

/* 10. Modal forms: course / counselling / parent / brochure / scholarship enquiry types */
{
  const cases = [
    ["Engineering course card → course_enquiry", async (p) => { await p.locator('#programs article:has-text("Engineering") >> text=Enquire Now').click(); }, "course_enquiry", "enq"],
    ["Hero counselling → counselling_request", async (p) => { await p.click("#top >> text=Talk to an Admission Counsellor"); }, "counselling_request", "enq"],
    ["Parents CTA → parent_enquiry", async (p) => { await p.click("#parents >> text=Speak With an Admission Counsellor"); }, "parent_enquiry", "enq"],
    ["Brochure → brochure_request", async (p) => { await p.click("#enquire >> text=Request Brochure"); }, "brochure_request", "enq"],
    ["Header Enquire Now → admission_enquiry", async (p) => { await p.click("header button.btn-primary"); }, "admission_enquiry", "enq"],
    ["Scholarship CTA → scholarship_enquiry", async (p) => { await p.click("#scholarships >> text=Check Scholarship Opportunities"); }, "scholarship_enquiry", "sch"],
  ];
  for (const [name, open, type, kind] of cases) {
    const { page, ctx, sent } = await newPage();
    await open(page);
    await page.waitForSelector('[role="dialog"]');
    const pre = kind === "enq" ? "modal-enq" : "modal-sch";
    await page.fill(`#${pre}-name`, "Test Student"); await page.fill(`#${pre}-mobile`, "9876543210");
    if (kind === "enq") await fillMain(page, pre, { program: type === "course_enquiry" ? "B.Tech" : "BCA" });
    else { await page.selectOption(`#${pre}-qual`, "Graduate (Bachelor's degree)"); await page.fill(`#${pre}-pct`, "81.5"); await page.selectOption(`#${pre}-program`, "B.Pharm"); }
    await page.check(`#${pre}-consent`);
    await waitStarted(page);
    await page.click('[role="dialog"] button[type="submit"]');
    await page.waitForSelector('[role="dialog"] >> text=Thank you for your enquiry!');
    check(name, sent.length === 1 && sent[0].body.enquiry_type === type, sent[0]?.body.enquiry_type);
    if (kind === "sch") check("Scholarship payload carries percentage", sent[0].body.previous_percentage === "81.5");
    await ctx.close();
  }
}

/* 11. Gallery lightbox */
{
  const { page, ctx } = await newPage();
  await page.locator("#campus").scrollIntoViewIfNeeded();
  check("Gallery shows 8 images", (await page.$$("#campus button[aria-label^='Open']")).length === 8);
  await page.click("#campus button[aria-label^='Open Central library']");
  check("Lightbox opens", await page.isVisible('[role="dialog"][aria-label*="Central library"]'));
  await page.keyboard.press("ArrowRight");
  check("Arrow key advances", await page.isVisible('[role="dialog"][aria-label*="Smart classrooms"]'));
  await page.click('button[aria-label="Previous image"]'); await page.click('button[aria-label="Previous image"]');
  check("Previous wraps to first", await page.isVisible('[role="dialog"][aria-label*="Campus architecture"]'));
  check("Lightbox carries no per-image disclaimer", !/Illustrative image|not an actual SRU/i.test(await page.textContent('[role="dialog"]')));
  await page.keyboard.press("Escape");
  check("Lightbox closes with Escape", !(await page.$('[role="dialog"]')));
  await ctx.close();
}
{
  const { page, ctx } = await newPage({ width: 390, height: 844 }, "/", { hasTouch: true });
  await page.locator("#campus").scrollIntoViewIfNeeded();
  await page.tap("#campus button[aria-label^='Open Central library']");
  check("Mobile: lightbox opens on tap with close button", await page.isVisible('button[aria-label="Close gallery"]'));
  await page.tap('button[aria-label="Close gallery"]');
  check("Mobile: lightbox closes", !(await page.$('[role="dialog"]')));
  await ctx.close();
}

/* 12. FAQ accordions */
{
  const { page, ctx } = await newPage();
  const btns = page.locator("#faq button[aria-expanded]");
  const n = await btns.count();
  await btns.nth(2).click(); await page.waitForTimeout(500);
  check("FAQ: item opens (aria-expanded=true)", (await btns.nth(2).getAttribute("aria-expanded")) === "true");
  check("FAQ: previous item collapses", (await btns.nth(0).getAttribute("aria-expanded")) === "false");
  check(`FAQ: ${n} questions`, n === 9);
  await ctx.close();
}

/* 13. Footer + legal links */
{
  const { page, ctx } = await newPage();
  const links = await page.$$eval("footer a[href]", (a) => a.map((x) => x.getAttribute("href")));
  check("Footer has Privacy, Terms, Instagram and email links", links.includes("/privacy") && links.includes("/terms") && links.includes("https://www.instagram.com/sruraipurofficial/") && links.includes("mailto:sruraipurofficial@gmail.com"));
  const emblem = await page.$eval('footer img[alt*="emblem"]', (i) => i.currentSrc);
  check("Footer uses the supplied emblem", emblem.includes("sru-logo"));
  const hdr = await page.$eval('header img[alt*="emblem"]', (i) => i.currentSrc);
  check("Header uses the supplied emblem", hdr.includes("sru-logo"));
  await ctx.close();
}

/* 14. Reduced motion */
{
  const { page, ctx } = await newPage({ width: 1440, height: 900 }, "/", { reducedMotion: "reduce" });
  const t = await page.$$eval("section[aria-label='SRU at a glance'] dd span[aria-hidden]", (e) => e.map((x) => x.textContent.replace(/\s+/g, "")));
  check("Reduced motion: stats show final values immediately", t.join("|").includes("25,000+") && t.join("|").includes("8,500+"), t.join("|"));
  await ctx.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
