/**
 * Server pipeline tests with stand-in Formspree / CRM / outbox servers (no network, no real data).
 * Run:  npx tsx --conditions=react-server tests/pipeline/pipeline.test.mts
 */
import http from "node:http";
import assert from "node:assert/strict";

type Req = { url: string; headers: http.IncomingHttpHeaders; body: any };
const log: Record<string, Req[]> = { formspree: [], crm: [], delivery: [], outbox: [] };
let mode = { formspree: "ok", crm: "ok", outbox: "ok" };
const hung: http.ServerResponse[] = [];

const server = http.createServer((req, res) => {
  let raw = ""; req.on("data", (c) => (raw += c));
  req.on("end", () => {
    let body: any = null; try { body = JSON.parse(raw); } catch { /* ignore */ }
    const u = req.url || "";
    const rec = (k: string) => log[k].push({ url: u, headers: req.headers, body });
    const send = (code: number, b: unknown) => { res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify(b)); };
    if (u.startsWith("/formspree")) {
      rec("formspree");
      if (mode.formspree === "hang") { hung.push(res); return; }
      if (mode.formspree === "503") return send(503, { error: "down" });
      if (mode.formspree === "403") return send(403, { error: "domain" });
      if (mode.formspree === "ok-false") return send(200, { ok: false, errors: [{ message: "spam" }] });
      return send(200, { ok: true });
    }
    if (u.endsWith("/website/delivery")) { rec("delivery"); return send(200, { ok: true }); }
    if (u.startsWith("/crm")) { rec("crm"); return mode.crm === "ok" ? send(200, { ok: true }) : send(503, {}); }
    if (u.startsWith("/outbox")) { rec("outbox"); return mode.outbox === "ok" ? send(200, "queued") : send(500, {}); }
    send(404, {});
  });
});
await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${(server.address() as any).port}`;

process.env.NEXT_PUBLIC_FORMSPREE_ENDPOINT = `${base}/formspree`;
process.env.CRM_LEAD_ENDPOINT = `${base}/crm/api/leads/website`;
process.env.CRM_LEAD_TOKEN = "test-token-not-a-secret";
process.env.NEXT_PUBLIC_SITE_URL = "https://sruraipur.vercel.app";
process.env.LEAD_MIRROR_TIMEOUT_MS = "700";
process.env.CRM_OUTBOX_URL = `${base}/outbox`; process.env.CRM_OUTBOX_ANON_KEY = "anon-test"; process.env.CRM_OUTBOX_SECRET = "outbox-test";
process.env.LEAD_DUPLICATE_WINDOW_SECONDS = "120";

const errors: string[] = [];
const origErr = console.error, origWarn = console.warn;
console.error = (...a: unknown[]) => { errors.push(a.join(" ")); }; console.warn = (...a: unknown[]) => { errors.push(a.join(" ")); };

const { acceptLead, newLeadId } = await import("../../src/lib/server/pipeline");
const reset = () => { for (const k of Object.keys(log)) log[k] = []; mode = { formspree: "ok", crm: "ok", outbox: "ok" }; errors.length = 0; };
let n = 0;
const mk = (over: Record<string, unknown> = {}) => ({
  leadId: newLeadId(), origin: "website" as const, type: "enquiry" as const, enquiryType: "admission_enquiry", fullName: "Test Student Alpha", mobile: `98000${String(10000 + n++).slice(-5)}`,
  program: "B.Tech", source: "direct", campaign: "", createdAt: new Date().toISOString(), consent: { given: true, text: "I agree.", version: "v2", at: new Date().toISOString() }, ipHash: "x", ...over,
});
const tests: [string, () => Promise<void>][] = [];
const t = (name: string, fn: () => Promise<void>) => tests.push([name, fn]);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

t("both channels deliver the SAME submission id; Formspree gets browser-equivalent headers, _subject and an empty honeypot; success is reported to the CRM", async () => {
  reset(); const lead = mk(); const r = await acceptLead(lead, lead.leadId);
  assert.equal(r.ok, true); assert.equal(r.mirror, "delivered"); assert.deepEqual(r.delivered!.sort(), ["formspree", "sru_crm"]);
  assert.equal(log.formspree[0].body.submission_id, lead.leadId); assert.equal(log.crm[0].body.submission_id, lead.leadId);
  const h = log.formspree[0].headers; assert.equal(h.origin, "https://sruraipur.vercel.app"); assert.ok(String(h["user-agent"]).length > 10); assert.equal(h.accept, "application/json");
  assert.equal(log.formspree[0].body._gotcha, ""); assert.match(log.formspree[0].body._subject, /SRU Admissions/);
  assert.deepEqual(log.delivery[0].body, { submission_id: lead.leadId, channel: "FORMSPREE", status: "DELIVERED", http_status: 200, error_class: null, via: "server" });
});
t("Formspree down (503) while the CRM succeeds: the student still succeeds, one re-attempt on a definite 5xx, FAILED reported with a sanitised class", async () => {
  reset(); mode.formspree = "503"; const lead = mk(); const r = await acceptLead(lead, lead.leadId);
  assert.equal(r.ok, true); assert.equal(r.mirror, "failed"); assert.ok(r.delivered!.includes("sru_crm")); assert.equal(log.crm.length, 1);
  assert.equal(log.formspree.length, 2);
  assert.deepEqual(log.delivery[0].body, { submission_id: lead.leadId, channel: "FORMSPREE", status: "FAILED", http_status: 503, error_class: "server_error", via: "server" });
});
t("a 2xx whose body says not-ok is NOT reported as delivered", async () => {
  reset(); mode.formspree = "ok-false"; const lead = mk(); const r = await acceptLead(lead, lead.leadId);
  assert.equal(r.ok, true); assert.equal(r.mirror, "failed"); assert.equal(log.delivery[0].body.status, "FAILED"); assert.equal(log.delivery[0].body.error_class, "rejected"); assert.equal(log.formspree.length, 1);
});
t("403 (domain / account restriction) is classified as forbidden and not retried", async () => {
  reset(); mode.formspree = "403"; const lead = mk(); const r = await acceptLead(lead, lead.leadId);
  assert.equal(r.mirror, "failed"); assert.equal(log.delivery[0].body.error_class, "forbidden"); assert.equal(log.formspree.length, 1);
});
t("a Formspree TIMEOUT is AMBIGUOUS: sent exactly once (no duplicate risk), no browser fallback flag, CRM unaffected", async () => {
  reset(); mode.formspree = "hang"; const lead = mk(); const r = await acceptLead(lead, lead.leadId);
  assert.equal(r.ok, true); assert.equal(r.mirror, "ambiguous"); assert.equal(log.formspree.length, 1);
  assert.equal(log.delivery[0].body.status, "AMBIGUOUS"); assert.equal(log.delivery[0].body.error_class, "timeout");
  hung.splice(0).forEach((x) => x.end());
});
t("CRM down while the database outbox succeeds: enquiry is accepted, Formspree copy still delivered, nothing lost", async () => {
  reset(); mode.crm = "503"; const lead = mk(); const r = await acceptLead(lead, lead.leadId);
  assert.equal(r.ok, true); assert.ok(r.delivered!.includes("crm_outbox")); assert.ok(r.delivered!.includes("formspree")); assert.equal(log.outbox.length, 1);
  assert.equal(log.outbox[0].body.p_event_id, lead.leadId); assert.equal(r.mirror, "delivered");
});
t("CRM down AND outbox down but Formspree delivered: still accepted (one durable copy exists)", async () => {
  reset(); mode.crm = "503"; mode.outbox = "500"; const lead = mk(); const r = await acceptLead(lead, lead.leadId);
  assert.equal(r.ok, true); assert.deepEqual(r.delivered, ["formspree"]);
});
t("every channel down: the student is told to retry and the slots are released", async () => {
  reset(); mode = { formspree: "503", crm: "503", outbox: "500" }; const lead = mk(); const r = await acceptLead(lead, lead.leadId);
  assert.equal(r.ok, false); assert.equal(r.status, 502);
  reset(); const again = await acceptLead(lead, lead.leadId); assert.equal(again.ok, true); assert.equal(again.duplicate, false);   // retry with the same id succeeds
});
t("the SAME submission id delivered repeatedly reaches each channel once", async () => {
  reset(); const lead = mk(); const a = await acceptLead(lead, lead.leadId); const b = await acceptLead(lead, lead.leadId); const c = await acceptLead(lead, lead.leadId);
  assert.equal(a.duplicate, false); assert.equal(b.duplicate, true); assert.equal(c.duplicate, true); assert.equal(log.crm.length, 1); assert.equal(log.formspree.length, 1);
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
t("the same student choosing a different programme is never suppressed", async () => {
  reset(); const a = mk(); const b = mk({ mobile: a.mobile, program: "MBA" });
  await acceptLead(a, a.leadId); const rb = await acceptLead(b, b.leadId); assert.equal(rb.duplicate, false); assert.equal(log.crm.length, 2);
});
t("a scholarship enquiry right after an admission enquiry from the same student is a separate enquiry", async () => {
  reset(); const a = mk(); const b = mk({ mobile: a.mobile, type: "scholarship", enquiryType: "scholarship_enquiry" });
  await acceptLead(a, a.leadId); const rb = await acceptLead(b, b.leadId); assert.equal(rb.duplicate, false); assert.equal(log.crm[1].body.enquiry_type, "scholarship_enquiry");
});
t("no personal data or credentials appear in any log line", async () => {
  reset(); mode.formspree = "503"; mode.crm = "503"; const lead = mk({ fullName: "Privacy Check Person", email: "privacy.check@example.com" });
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
