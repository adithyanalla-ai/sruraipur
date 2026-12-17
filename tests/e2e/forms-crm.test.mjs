/**
 * Every enquiry entry point submits ONLY to the site's own /api/leads (→ CRM). The API is intercepted: no real submission is made.
 * Run: BASE_URL=http://localhost:3100 NODE_PATH=$(npm root -g) node tests/e2e/forms-crm.test.mjs
 */
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const BASE = process.env.BASE_URL || "http://localhost:3100";
const b = await chromium.launch();
let fails = 0;
const check = (n, ok, d = "") => { if (!ok) fails++; console.log(`${ok ? "PASS" : "FAIL"}  ${n}${ok ? "" : "  → " + d}`); };

async function run(label, open, pre, type, program) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const api = [], foreign = [];
  page.on("request", (r) => { const u = new URL(r.url()); if (u.origin !== new URL(BASE).origin && !/fonts\.(g|gstatic)|google|facebook|googletagmanager/.test(u.host)) foreign.push(u.host); });
  await page.route("**/api/leads", (r) => { if (r.request().method() !== "POST") return r.continue(); api.push(JSON.parse(r.request().postData() || "{}")); r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true }) }); });
  await page.goto(BASE + "/?utm_source=meta&utm_campaign=adm27", { waitUntil: "networkidle" });
  await open(page);
  await page.waitForSelector(`#${pre}-name`);
  await page.fill(`#${pre}-name`, "Test Student"); await page.fill(`#${pre}-mobile`, "9876543210");
  if (await page.$(`#${pre}-state`)) await page.selectOption(`#${pre}-state`, "Chhattisgarh").catch(() => {});
  if (await page.$(`#${pre}-city`)) await page.fill(`#${pre}-city`, "Raipur");
  if (await page.$(`#${pre}-qual`)) await page.selectOption(`#${pre}-qual`, { index: 1 });
  if (type === "scholarship_enquiry") { if (await page.$(`#${pre}-pct`)) await page.fill(`#${pre}-pct`, "81.5"); }
  if (await page.$(`#${pre}-program`) && program) await page.selectOption(`#${pre}-program`, program).catch(() => {});
  await page.check(`#${pre}-consent`);
  await page.waitForTimeout(2700);
  await page.click(`#${pre}-consent >> xpath=ancestor::form//button[@type="submit"]`);
  await page.waitForSelector("text=Thank you for your enquiry!", { timeout: 8000 }).catch(() => {});
  const p = api[0]?.payload;
  check(`${label}: exactly one POST to /api/leads`, api.length === 1, String(api.length));
  check(`${label}: type ${type}, mobile +91…, programme, attribution, consent text + version, submission id`,
    p?.enquiry_type === type && p?.mobile_number === "+919876543210" && (!program || p?.interested_program === program) && p?.utm_source === "meta" && p?.utm_campaign === "adm27"
    && (api[0]?.consentText || "").length > 20 && !!p?.consent_text_version && /^SRU27-/.test(p?.submission_id) && !isNaN(Date.parse(p?.submission_timestamp)), JSON.stringify(p)?.slice(0, 300));
  check(`${label}: nothing is sent to any other host`, foreign.length === 0, foreign.join());
  await ctx.close();
}
await run("Main enquiry form", (p) => p.evaluate(() => document.getElementById("enquiry-form").scrollIntoView()), "main", "admission_enquiry", "BCA");
await run("Header enquiry popup", (p) => p.click("header button.btn-primary"), "modal-enq", "admission_enquiry", "BCA");
await run("Schedule a counselling call (hero)", (p) => p.click("text=Talk to an Admission Counsellor"), "modal-enq", "counselling_request", "B.Tech");
await run("Footer counselling call", (p) => p.click("footer >> text=Counselling call"), "modal-enq", "counselling_request", "B.Tech");
await run("Footer brochure request", (p) => p.click("footer >> text=Request brochure"), "modal-enq", "brochure_request", "BCA");
await run("Footer scholarship enquiry", (p) => p.click("footer >> text=Scholarship enquiry"), "modal-sch", "scholarship_enquiry", "B.Pharm");
await run("Scholarship section", (p) => p.click("#scholarships >> text=Check Scholarship Opportunities"), "modal-sch", "scholarship_enquiry", "B.Pharm");
await run("Programme-specific enquiry", (p) => p.click("#programs >> text=Enquire Now"), "modal-enq", "course_enquiry", null);
await b.close(); process.exit(fails ? 1 : 0);
