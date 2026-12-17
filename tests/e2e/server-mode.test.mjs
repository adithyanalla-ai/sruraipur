/**
 * Server-delivery mode (NEXT_PUBLIC_LEAD_DELIVERY=server build). Both forms post ONLY to /api/leads; the browser touches Formspree directly
 * ONLY as a backup when the server reports its Formspree copy definitely failed (never for delivered / ambiguous), and then acknowledges via /api/leads/mirror-ack.
 * Run: BASE_URL=http://localhost:3101 NODE_PATH=$(npm root -g) node tests/e2e/server-mode.test.mjs
 */
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const BASE = process.env.BASE_URL || "http://localhost:3101";
const b = await chromium.launch();
let fails = 0;
const check = (n, ok, d = "") => { if (!ok) fails++; console.log(`${ok ? "PASS" : "FAIL"}  ${n}${ok ? "" : "  → " + d}`); };

async function run(label, open, pre, fill, type, mirror) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const api = [], direct = [], acks = [];
  await page.route("**/formspree.io/**", (r) => { direct.push(JSON.parse(r.request().postData() || "{}")); r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true }) }); });
  await page.route("**/api/leads/mirror-ack", (r) => { acks.push(JSON.parse(r.request().postData() || "{}")); r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true }) }); });
  await page.route("**/api/leads", (r) => { if (r.request().method() !== "POST") return r.continue(); api.push(JSON.parse(r.request().postData() || "{}")); r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true, mirror }) }); });
  await page.goto(BASE, { waitUntil: "networkidle" });
  await open(page);
  await page.waitForSelector('[role="dialog"]');
  await page.fill(`#${pre}-name`, "Test Student"); await page.fill(`#${pre}-mobile`, "9876543210");
  await fill(page, pre);
  await page.check(`#${pre}-consent`);
  await page.waitForTimeout(2700);
  await page.click('[role="dialog"] button[type="submit"]');
  await page.waitForSelector('[role="dialog"] >> text=Thank you for your enquiry!');
  await page.waitForTimeout(800);
  const id = api[0]?.payload?.submission_id;
  check(`${label} [mirror=${mirror}]: exactly one /api/leads POST with ${type}`, api.length === 1 && api[0].payload.enquiry_type === type && !!id);
  if (mirror === "failed") {
    check(`${label} [failed]: browser sends the backup copy to Formspree with the SAME submission id`, direct.length === 1 && direct[0].submission_id === id && direct[0]._gotcha === "", JSON.stringify(direct.map((d) => d.submission_id)));
    check(`${label} [failed]: browser acknowledges the outcome (delivered) without any credential`, acks.length === 1 && acks[0].submission_id === id && acks[0].status === "delivered" && Object.keys(acks[0]).sort().join() === "status,submission_id");
  } else {
    check(`${label} [${mirror}]: no direct Formspree call and no acknowledgement (no duplicate risk)`, direct.length === 0 && acks.length === 0, `${direct.length}/${acks.length}`);
  }
  await ctx.close();
}
const enq = [(p) => p.click("header button.btn-primary"), "modal-enq", async (p, pre) => {
  await p.selectOption(`#${pre}-state`, "Chhattisgarh").catch(() => {}); if (await p.$(`#${pre}-city`)) await p.fill(`#${pre}-city`, "Raipur");
  await p.selectOption(`#${pre}-qual`, "Passed Class 12 – Science (PCM)"); await p.selectOption(`#${pre}-program`, "BCA");
}, "admission_enquiry"];
const sch = [(p) => p.click("#scholarships >> text=Check Scholarship Opportunities"), "modal-sch", async (p, pre) => {
  await p.selectOption(`#${pre}-qual`, "Graduate (Bachelor's degree)"); await p.fill(`#${pre}-pct`, "81.5"); await p.selectOption(`#${pre}-program`, "B.Pharm");
}, "scholarship_enquiry"];
for (const mirror of ["delivered", "failed", "ambiguous"]) { await run("Enquiry form", ...enq, mirror); await run("Scholarship form", ...sch, mirror); }
await b.close(); process.exit(fails ? 1 : 0);
