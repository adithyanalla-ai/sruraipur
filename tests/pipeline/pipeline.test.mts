/**
 * Server pipeline tests with stand-in CRM / outbox servers (no network, no real data).
 * Run:  npx tsx --conditions=react-server tests/pipeline/pipeline.test.mts
 */
import http from "node:http";
import assert from "node:assert/strict";

type Req = { url: string; headers: http.IncomingHttpHeaders; body: any };
const log: Record<string, Req[]> = { crm: [], outbox: [], other: [] };
let mode = { crm: "ok", outbox: "ok" };
const hung: http.ServerResponse[] = [];

const server = http.createServer((req, res) => {
  let raw = ""; req.on("data", (c) => (raw += c));
  req.on("end", () => {
    let body: any = null; try { body = JSON.parse(raw); } catch { /* ignore */ }
    const u = req.url || "";
    const rec = (k: string) => log[k].push({ url: u, headers: req.headers, body });
    const send = (code: number, b: unknown) => { res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify(b)); };
    if (u.startsWith("/other")) { rec("other"); return send(200, { ok: true }); }
    if (u.startsWith("/crm")) { rec("crm"); if (mode.crm === "hang") { hung.push(res); return; } if (mode.crm === "422") return send(422, {}); return mode.crm === "ok" ? send(200, { ok: true }) : send(503, {}); }
    if (u.startsWith("/outbox")) { rec("outbox"); return mode.outbox === "ok" ? send(200, "queued") : send(500, {}); }
    send(404, {});
  });
});
await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${(server.address() as any).port}`;

process.env.CRM_LEAD_ENDPOINT = `${base}/crm/api/leads/website`;
process.env.CRM_LEAD_TOKEN = "test-token-not-a-secret";
process.env.NEXT_PUBLIC_SITE_URL = "https://sruraipur.vercel.app";
process.env.CRM_OUTBOX_URL = `${base}/outbox`; process.env.CRM_OUTBOX_ANON_KEY = "anon-test"; process.env.CRM_OUTBOX_SECRET = "outbox-test";
process.env.LEAD_DUPLICATE_WINDOW_SECONDS = "120";

const errors: string[] = [];
const origErr = console.error, origWarn = console.warn;
console.error = (...a: unknown[]) => { errors.push(a.join(" ")); }; console.warn = (...a: unknown[]) => { errors.push(a.join(" ")); };

const { acceptLead, newLeadId } = await import("../../src/lib/server/pipeline");
const reset = () => { for (const k of Object.keys(log)) log[k] = []; mode = { crm: "ok", outbox: "ok" }; errors.length = 0; };
let n = 0;
const mk = (over: Record<string, unknown> = {}) => ({
  leadId: newLeadId(), origin: "website" as const, type: "enquiry" as const, enquiryType: "admission_enquiry", fullName: "Test Student Alpha", mobile: `98000${String(10000 + n++).slice(-5)}`,
  program: "B.Tech", source: "direct", campaign: "", createdAt: new Date().toISOString(), consent: { given: true, text: "I agree.", version: "v2", at: new Date().toISOString() }, ipHash: "x", ...over,
});
const tests: [string, () => Promise<void>][] = [];
const t = (name: string, fn: () => Promise<void>) => tests.push([name, fn]);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

t("CRM accepts: success, the CRM receives the complete record under the submission id, the outbox is not used, and no other host is contacted", async () => {
  reset(); const lead = mk({ email: "a@example.com" }); const r = await acceptLead(lead, lead.leadId);
  assert.equal(r.ok, true); assert.deepEqual(r.delivered, ["sru_crm"]); assert.equal(log.crm.length, 1); assert.equal(log.outbox.length, 0);
  const b = log.crm[0].body; assert.equal(b.submission_id, lead.leadId); assert.equal(b.consent_text, "I agree."); assert.equal(b.consent_text_version, "v2"); assert.equal(b.interested_program, "B.Tech"); assert.equal(b.mobile_number, `+91${lead.mobile}`);
  assert.equal(log.crm[0].headers["idempotency-key"], lead.leadId); assert.equal(log.crm[0].headers.authorization, "Bearer test-token-not-a-secret");
});
t("scholarship / counselling / programme-specific enquiries keep their type and programme", async () => {
  reset();
  for (const [type, enquiryType] of [["scholarship", "scholarship_enquiry"], ["counselling", "counselling_request"], ["counselling", "parent_enquiry"], ["enquiry", "course_enquiry"], ["brochure", "brochure_request"]] as const) {
    const l = mk({ type, enquiryType, program: "B.Pharm" }); assert.equal((await acceptLead(l, l.leadId)).ok, true);
  }
  assert.deepEqual(log.crm.map((r) => r.body.enquiry_type), ["scholarship_enquiry", "counselling_request", "parent_enquiry", "course_enquiry", "brochure_request"]);
  assert.ok(log.crm.every((r) => r.body.interested_program === "B.Pharm"));
});
t("CRM API down but the database outbox accepts: success; the SAME payload and submission id are queued for automatic ingestion", async () => {
  reset(); mode.crm = "503"; const lead = mk({ email: "o@example.com" }); const r = await acceptLead(lead, lead.leadId);
  assert.equal(r.ok, true); assert.ok(r.delivered!.includes("crm_outbox")); assert.equal(log.outbox.length, 1);
  assert.equal(log.outbox[0].body.p_event_id, lead.leadId); assert.equal(log.outbox[0].body.p_payload.submission_id, lead.leadId);
  assert.equal(log.outbox[0].body.p_payload.consent_text, "I agree."); assert.equal(log.outbox[0].body.p_payload.consent_text_version, "v2");
});
t("CRM request times out / network failure: also recovered through the outbox", async () => {
  reset(); mode.crm = "hang"; process.env.LEAD_CRM_TIMEOUT_MS = "500"; const lead = mk(); const r = await acceptLead(lead, lead.leadId);
  assert.equal(r.ok, true); assert.ok(r.delivered!.includes("crm_outbox")); hung.splice(0).forEach((x) => x.end()); delete process.env.LEAD_CRM_TIMEOUT_MS;
});
t("CRM AND outbox both down: NOT a success, a clear message, nothing is marked sent, and the same submission can be retried successfully", async () => {
  reset(); mode = { crm: "503", outbox: "500" }; const lead = mk(); const r = await acceptLead(lead, lead.leadId);
  assert.equal(r.ok, false); assert.equal(r.status, 502); assert.equal(r.code, "DELIVERY_FAILED"); assert.match(r.message!, /try again/i);
  reset(); const again = await acceptLead(lead, lead.leadId); assert.equal(again.ok, true); assert.equal(again.duplicate, false);
});
t("an optional extra sink (webhook) succeeding does NOT make a submission successful when the CRM and the outbox both failed", async () => {
  reset(); mode = { crm: "503", outbox: "500" }; process.env.LEAD_WEBHOOK_URLS = `${base}/other`;
  const lead = mk(); const r = await acceptLead(lead, lead.leadId); assert.equal(r.ok, false); assert.equal(log.other.length, 0); delete process.env.LEAD_WEBHOOK_URLS;
});
t("a CRM validation rejection (422) is not queued and is reported as a failure", async () => {
  reset(); mode.crm = "422"; const lead = mk(); const r = await acceptLead(lead, lead.leadId); assert.equal(r.ok, false); assert.equal(log.outbox.length, 0);
});
t("without the CRM configured the website refuses to claim success", async () => {
  reset(); const saved = process.env.CRM_LEAD_ENDPOINT; delete process.env.CRM_LEAD_ENDPOINT; const lead = mk(); const r = await acceptLead(lead, lead.leadId);
  assert.equal(r.ok, false); assert.equal(r.code, "NOT_CONFIGURED"); process.env.CRM_LEAD_ENDPOINT = saved!;
});
t("the SAME submission id delivered repeatedly reaches the CRM once", async () => {
  reset(); const lead = mk(); const a = await acceptLead(lead, lead.leadId); const b = await acceptLead(lead, lead.leadId); const c = await acceptLead(lead, lead.leadId);
  assert.equal(a.duplicate, false); assert.equal(b.duplicate, true); assert.equal(c.duplicate, true); assert.equal(log.crm.length, 1);
});
t("an identical enquiry with a NEW id inside the short window is absorbed; the same student later (window elapsed) goes through as a fresh enquiry", async () => {
  reset(); process.env.LEAD_DUPLICATE_WINDOW_SECONDS = "1";
  const a = mk(); const b = mk({ mobile: a.mobile }); const c = mk({ mobile: a.mobile });
  assert.equal((await acceptLead(a, a.leadId)).duplicate, false);
  const rb = await acceptLead(b, b.leadId); assert.equal(rb.duplicate, true); assert.equal(log.crm.length, 1);
  await sleep(1300);
  const rc = await acceptLead(c, c.leadId); assert.equal(rc.duplicate, false); assert.equal(log.crm.length, 2);
  assert.notEqual(log.crm[0].body.submission_id, log.crm[1].body.submission_id);
  process.env.LEAD_DUPLICATE_WINDOW_SECONDS = "120";
});
t("the same student choosing a different programme, or a scholarship enquiry right after an admission enquiry, is never suppressed", async () => {
  reset(); const a = mk(); const b = mk({ mobile: a.mobile, program: "MBA" }); const c = mk({ mobile: a.mobile, type: "scholarship", enquiryType: "scholarship_enquiry" });
  await acceptLead(a, a.leadId); assert.equal((await acceptLead(b, b.leadId)).duplicate, false); assert.equal((await acceptLead(c, c.leadId)).duplicate, false); assert.equal(log.crm.length, 3);
});
t("no personal data or credentials appear in any log line", async () => {
  reset(); mode = { crm: "503", outbox: "500" }; const lead = mk({ fullName: "Privacy Check Person", email: "privacy.check@example.com" });
  await acceptLead(lead, lead.leadId);
  const all = errors.join("\n");
  for (const secret of [lead.mobile, "Privacy Check", "privacy.check@example.com", "test-token-not-a-secret", "outbox-test", "anon-test"]) assert.ok(!all.includes(secret), `log leaked: ${secret}`);
});

let failed = 0;
for (const [name, fn] of tests) {
  try { await fn(); origWarn(`  ok   ${name}`); } catch (e) { failed++; origErr(`  FAIL ${name}\n       ${(e as Error).message}`); }
}
server.close(); hung.forEach((x) => x.end());
origWarn(failed ? `\n${failed} of ${tests.length} failed` : `\nall ${tests.length} passed`);
process.exit(failed ? 1 : 0);
