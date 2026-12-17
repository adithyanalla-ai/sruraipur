import "server-only";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { setIfAbsent, del, hit } from "./kv";
import { MirrorFailure, reportMirror, sendFormspree, type MirrorOutcome } from "./mirror";

export type LeadOrigin = "website" | "meta_lead_ads" | "google_ads";

export interface Lead {
  leadId: string;
  origin: LeadOrigin;
  type: "enquiry" | "counselling" | "scholarship" | "brochure";
  /** Fine-grained enquiry type of the unified website payload (admission_enquiry, parent_enquiry, ...). */
  enquiryType?: string;
  email?: string;
  preferredLanguage?: string;
  fullName: string;
  mobile: string; // 10 digits
  state?: string;
  city?: string;
  qualification?: string;
  percentage?: string;
  program: string;
  admissionYear?: string;
  preferredTime?: string;
  source: string;
  campaign: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  gclid?: string;
  fbclid?: string;
  landingPath?: string;
  referrer?: string;
  createdAt: string;
  consent: { given: boolean; text: string; version: string; at: string };
  ipHash: string;
}

export interface ProcessResult {
  ok: boolean;
  status: number;
  leadId?: string;
  duplicate?: boolean;
  delivered?: string[];
  code?: "NOT_CONFIGURED" | "DELIVERY_FAILED" | "RATE_LIMITED";
  message?: string;
  /** Outcome of the independent Formspree copy (no personal data). `failed` = definitely not delivered; `ambiguous` = unknown, never auto-resent. */
  mirror?: "delivered" | "failed" | "ambiguous";
}

export function newLeadId(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.randomBytes(8);
  let s = "";
  for (const b of bytes) s += alphabet[b % alphabet.length];
  return `SRU27-${s}`;
}

export const sha = (s: string) => crypto.createHash("sha256").update(s).digest("hex");

/* ───────────────────────────── delivery sinks ───────────────────────────── */

const csv = (v?: string) => (v || "").split(",").map((s) => s.trim()).filter(Boolean);

/** Thrown for any non-2xx answer so callers can tell a permanent rejection (4xx validation) from a recoverable outage (network, 5xx, auth misconfiguration). */
export class HttpError extends Error {
  constructor(public status: number) { super(`HTTP ${status}`); }
}
/** Recoverable = worth queueing for automatic retry: network/timeout, 5xx, 401/403 (token not yet fixed), 408, 429. Not recoverable: other 4xx (the CRM rejected the payload itself). */
export const recoverable = (e: unknown) => !(e instanceof HttpError) || e.status >= 500 || [401, 403, 408, 429].includes(e.status);

async function postJson(url: string, body: unknown, headers: Record<string, string> = {}, timeoutMs = 9000) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(body),
      signal: ctl.signal,
      redirect: "follow",
      cache: "no-store",
    });
    if (!res.ok) throw new HttpError(res.status);
    return res;
  } finally {
    clearTimeout(t);
  }
}

function signed(body: unknown): Record<string, string> {
  const secret = process.env.LEAD_WEBHOOK_SECRET;
  if (!secret) return {};
  const sig = crypto.createHmac("sha256", secret).update(JSON.stringify(body)).digest("hex");
  return { "x-sru-signature": `sha256=${sig}` };
}

async function withRetry<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch {
    await new Promise((r) => setTimeout(r, 400));
    return fn();
  }
}

type SinkCtx = { mirror?: MirrorOutcome };
type Sink = { name: string; critical: boolean; run: (lead: Lead, ctx: SinkCtx) => Promise<void>; only?: LeadOrigin };

/** Unified record shared by Formspree and the CRM (same shape the browser sends). `leadId` doubles as submission_id. */
function toUnified(lead: Lead) {
  return {
    source: "website",
    submission_id: lead.leadId,
    enquiry_type: lead.enquiryType || `${lead.type}_enquiry`,
    student_name: lead.fullName,
    mobile_number: `+91${lead.mobile}`,
    email: lead.email || "",
    state: lead.state || "",
    city_or_district: lead.city || "",
    qualification: lead.qualification || "",
    interested_program: lead.program,
    admission_year: lead.admissionYear || "",
    preferred_language: lead.preferredLanguage || "",
    preferred_call_time: lead.preferredTime || "",
    previous_percentage: lead.percentage || "",
    consent: lead.consent.given,
    consent_text_version: lead.consent.version,
    consent_text: lead.consent.text,
    utm_source: lead.utm_source || "",
    utm_medium: lead.utm_medium || "",
    utm_campaign: lead.utm_campaign || "",
    utm_content: lead.utm_content || "",
    utm_term: lead.utm_term || "",
    page_url: lead.landingPath || "",
    referrer: lead.referrer || "",
    submission_timestamp: lead.createdAt,
  };
}

function buildSinks(): Sink[] {
  const sinks: Sink[] = [];

  // Formspree (server-side). Website leads only; inbound Meta/Google leads are not mirrored here.
  const formspree = process.env.NEXT_PUBLIC_FORMSPREE_ENDPOINT || "https://formspree.io/f/xvkrrwbe";
  sinks.push({
    name: "formspree",
    critical: true,
    only: "website",
    run: async (lead, ctx) => {
      // Strict: a 2xx whose body reports errors is a failure; a timeout is AMBIGUOUS and is never re-sent (Formspree may already have it).
      const body = { _subject: `SRU Admissions ${lead.admissionYear || "2027"}: ${(lead.enquiryType || lead.type).replace(/_/g, " ")} – ${lead.program || "program not chosen"}`, ...toUnified(lead) };
      const outcome = await sendFormspree(formspree, body);
      ctx.mirror = outcome;
      if (outcome.status !== "DELIVERED") throw new MirrorFailure(outcome);
    },
  });

  // SRU Admissions CRM: inactive until BOTH values are configured. Never receives data otherwise.
  // `Idempotency-Key` = submission_id so a retry (or a parallel Formspree copy) can never create a second record.
  // CRITICAL when configured: the CRM stores the raw event durably BEFORE processing and answers 200/202 only after that, so a 2xx here
  // means the enquiry is safely in the CRM. A student is told "received" when AT LEAST ONE durable store (CRM or Formspree) has it;
  // a partial failure is logged (no personal data) and recoverable because both stores use the same submission_id.
  if (process.env.CRM_LEAD_ENDPOINT && process.env.CRM_LEAD_TOKEN) {
    const crm = process.env.CRM_LEAD_ENDPOINT;
    sinks.push({
      name: "sru_crm",
      critical: true,
      run: async (lead) => {
        await withRetry(() =>
          postJson(crm, toUnified(lead), { Authorization: `Bearer ${process.env.CRM_LEAD_TOKEN}`, "Idempotency-Key": lead.leadId }),
        );
      },
    });
  }

  const sheets = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  if (sheets) {
    sinks.push({
      name: "google_sheets",
      critical: true,
      run: async (lead) => {
        const flat = { ...lead, consentGiven: lead.consent.given, consentVersion: lead.consent.version, consentAt: lead.consent.at };
        await withRetry(() => postJson(sheets, flat));
      },
    });
  }

  csv(process.env.LEAD_WEBHOOK_URLS).forEach((url, i) => {
    sinks.push({
      name: `webhook_${i + 1}`,
      critical: true,
      run: async (lead) => {
        const body = { event: "lead.created", lead };
        await withRetry(() => postJson(url, body, signed(body)));
      },
    });
  });

  if (process.env.RESEND_API_KEY && process.env.LEAD_NOTIFY_EMAIL_TO && process.env.LEAD_NOTIFY_EMAIL_FROM) {
    sinks.push({
      name: "email",
      critical: true,
      run: async (lead) => {
        const rows: [string, string | undefined][] = [
          ["Lead ID", lead.leadId],
          ["Type", lead.type],
          ["Name", lead.fullName],
          ["Mobile", lead.mobile],
          ["State", lead.state],
          ["City", lead.city],
          ["Qualification", lead.qualification],
          ["Percentage", lead.percentage],
          ["Program", lead.program],
          ["Admission year", lead.admissionYear],
          ["Preferred call time", lead.preferredTime],
          ["Source", lead.source],
          ["Campaign", lead.campaign],
          ["UTM", [lead.utm_source, lead.utm_medium, lead.utm_campaign, lead.utm_content, lead.utm_term].filter(Boolean).join(" / ")],
          ["Received", lead.createdAt],
        ];
        const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
        const html = `<table cellpadding="6" style="font-family:Arial,sans-serif;font-size:14px">${rows
          .filter(([, v]) => v)
          .map(([k, v]) => `<tr><td><b>${esc(k)}</b></td><td>${esc(v!)}</td></tr>`)
          .join("")}</table>`;
        await withRetry(() =>
          postJson(
            "https://api.resend.com/emails",
            {
              from: process.env.LEAD_NOTIFY_EMAIL_FROM,
              to: csv(process.env.LEAD_NOTIFY_EMAIL_TO),
              subject: `New SRU ${lead.type} lead: ${lead.fullName} (${lead.program})`,
              html,
            },
            { Authorization: `Bearer ${process.env.RESEND_API_KEY}` },
          ),
        );
      },
    });
  }

  // Local development only. Never persists on Vercel's read-only filesystem.
  if (process.env.LEAD_FILE_SINK === "true" && !process.env.VERCEL) {
    sinks.push({
      name: "dev_file",
      critical: true,
      run: async (lead) => {
        const dir = path.join(process.cwd(), ".data");
        await fs.mkdir(dir, { recursive: true });
        await fs.appendFile(path.join(dir, "leads.jsonl"), JSON.stringify(lead) + "\n");
      },
    });
  }

  // Non-critical: automation that follows up after a lead is safely stored.
  if (process.env.AI_CALLING_WEBHOOK_URL) {
    const url = process.env.AI_CALLING_WEBHOOK_URL;
    sinks.push({
      name: "ai_calling",
      critical: false,
      run: async (lead) => {
        const body = { event: "lead.created", lead };
        await postJson(url, body, signed(body));
      },
    });
  }

  if (
    process.env.WHATSAPP_CLOUD_TOKEN &&
    process.env.WHATSAPP_CLOUD_PHONE_NUMBER_ID &&
    process.env.WHATSAPP_CLOUD_TEMPLATE_NAME
  ) {
    sinks.push({
      name: "whatsapp_cloud",
      critical: false,
      run: async (lead) => {
        await postJson(
          `https://graph.facebook.com/v21.0/${process.env.WHATSAPP_CLOUD_PHONE_NUMBER_ID}/messages`,
          {
            messaging_product: "whatsapp",
            to: `91${lead.mobile}`,
            type: "template",
            template: {
              name: process.env.WHATSAPP_CLOUD_TEMPLATE_NAME,
              language: { code: process.env.WHATSAPP_CLOUD_TEMPLATE_LANG || "en" },
              components: [{ type: "body", parameters: [{ type: "text", text: lead.fullName.split(" ")[0] }] }],
            },
          },
          { Authorization: `Bearer ${process.env.WHATSAPP_CLOUD_TOKEN}` },
        );
      },
    });
  }

  return sinks;
}

/**
 * Durable outbox. Used ONLY when the CRM web app could not take the enquiry (outage / deploy / 5xx). It enqueues the unchanged payload (same submission_id,
 * consent text and version included) into the CRM *database* through a narrow, secret-guarded function (migration 0022). The CRM's existing retry job then
 * ingests it idempotently until it succeeds. It needs no privileged credential: the Supabase anon key is public by design and the function is useless without
 * CRM_OUTBOX_SECRET. Inactive until all three variables are set.
 */
export const outboxConfigured = () => Boolean(process.env.CRM_OUTBOX_URL && process.env.CRM_OUTBOX_ANON_KEY && process.env.CRM_OUTBOX_SECRET);

async function enqueueOutbox(lead: Lead): Promise<"queued" | "exists"> {
  const payload = toUnified(lead);
  const base = process.env.CRM_OUTBOX_URL!.replace(/\/+$/, "");
  const res = await withRetry(() =>
    postJson(`${base}/rest/v1/rpc/crm_website_outbox_enqueue`, { p_secret: process.env.CRM_OUTBOX_SECRET, p_event_id: lead.leadId, p_event_type: payload.enquiry_type, p_payload: payload },
      { apikey: process.env.CRM_OUTBOX_ANON_KEY!, Authorization: `Bearer ${process.env.CRM_OUTBOX_ANON_KEY}` }),
  );
  const answer = (await res.json().catch(() => null)) as unknown;
  if (answer !== "queued" && answer !== "exists") throw new Error("unexpected outbox answer");
  return answer;
}

export function integrationStatus() {
  const sinks = buildSinks();
  return {
    critical: sinks.filter((s) => s.critical).map((s) => s.name),
    auxiliary: sinks.filter((s) => !s.critical).map((s) => s.name),
    outbox: outboxConfigured(),
    sharedStore: Boolean(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN),
    metaCapi: Boolean(process.env.META_CAPI_TOKEN && process.env.NEXT_PUBLIC_META_PIXEL_ID),
  };
}

/* ───────────────────────────── Meta Conversions API ───────────────────────────── */

export async function sendMetaCapiLead(args: {
  eventId: string;
  sourceUrl: string;
  ip: string;
  ua: string;
  fbp?: string;
  fbc?: string;
  program: string;
  type: string;
}) {
  const pixel = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const token = process.env.META_CAPI_TOKEN;
  if (!pixel || !token) return;
  // No raw personal information is sent: only technical identifiers the user's browser already shared with Meta.
  const body: Record<string, unknown> = {
    access_token: token,
    data: [
      {
        event_name: "Lead",
        event_time: Math.floor(Date.now() / 1000),
        event_id: args.eventId,
        action_source: "website",
        event_source_url: args.sourceUrl,
        user_data: {
          client_ip_address: args.ip,
          client_user_agent: args.ua,
          ...(args.fbp ? { fbp: args.fbp } : {}),
          ...(args.fbc ? { fbc: args.fbc } : {}),
        },
        custom_data: { content_name: args.program, lead_type: args.type },
      },
    ],
  };
  if (process.env.META_CAPI_TEST_EVENT_CODE) body.test_event_code = process.env.META_CAPI_TEST_EVENT_CODE;
  await postJson(`https://graph.facebook.com/v21.0/${pixel}/events`, body);
}

/* ───────────────────────────── main pipeline ───────────────────────────── */

export async function rateLimit(ip: string, scope = "lead"): Promise<boolean> {
  const [short, long] = await Promise.all([
    hit(`rl:${scope}:10m:${ip}`, 600),
    hit(`rl:${scope}:1h:${ip}`, 3600),
  ]);
  return short <= 6 && long <= 20;
}

/**
 * Accepts a lead only after at least one critical sink (Sheets / CRM webhook / email / dev file) confirms receipt.
 * Duplicates (same mobile + programme within 24h) are acknowledged without re-delivering or re-converting.
 */
/** Window (seconds) in which an identical enquiry with a NEW submission id is treated as an accidental double submit. 0 disables. Default 120. */
export const duplicateWindowSeconds = () => {
  const n = Number(process.env.LEAD_DUPLICATE_WINDOW_SECONDS ?? 120);
  return Number.isFinite(n) && n >= 0 ? Math.min(Math.floor(n), 3600) : 120;
};

export async function acceptLead(lead: Lead, idempotencyKey?: string): Promise<ProcessResult> {
  const sinks = buildSinks().filter((s) => !s.only || s.only === lead.origin);
  const critical = sinks.filter((s) => s.critical);
  if (critical.length === 0) {
    return {
      ok: false,
      status: 503,
      code: "NOT_CONFIGURED",
      message: "Online enquiries are not enabled yet. Please contact the admissions team directly.",
    };
  }

  const dedupeKey = `dup:${sha(`${lead.mobile}|${lead.program.toLowerCase()}|${lead.type === "scholarship" ? "s" : "e"}`)}`;
  const idemKey = idempotencyKey ? `idem:${idempotencyKey}` : null;

  if (idemKey) {
    const prior = await setIfAbsent(idemKey, lead.leadId, 3600);
    if (prior) return { ok: true, status: 200, leadId: prior, duplicate: true };
  }
  // Only an identical enquiry repeated within a SHORT window (an accidental double click with a new submission id) is absorbed here. A genuine fresh
  // enquiry later — even for the same programme — always goes through; the CRM attaches it to the same student as a repeat enquiry.
  // Delivery retries carry the same submission id and are handled by the idempotency key above.
  const windowSec = duplicateWindowSeconds();
  if (windowSec > 0) {
    const existing = await setIfAbsent(dedupeKey, lead.leadId, windowSec);
    if (existing) {
      console.warn(JSON.stringify({ event: "lead.rapid_duplicate_absorbed", leadId: lead.leadId, firstLeadId: existing, windowSec }));
      return { ok: true, status: 200, leadId: existing, duplicate: true };
    }
  }

  const ctx: SinkCtx = {};
  const results = await Promise.allSettled(critical.map((s) => s.run(lead, ctx)));
  const delivered = critical.filter((_, i) => results[i].status === "fulfilled").map((s) => s.name);
  results.forEach((r, i) => {
    if (r.status === "rejected") console.error(`[lead] sink ${critical[i].name} failed:`, (r.reason as Error)?.message);   // messages are status codes / classes only — no personal data
  });

  // CRM web app unreachable (recoverable failure) → queue the enquiry durably in the CRM database; its retry job delivers it until it succeeds.
  const crmIdx = critical.findIndex((s) => s.name === "sru_crm");
  const crmRes = crmIdx >= 0 ? results[crmIdx] : undefined;
  if (crmRes && crmRes.status === "rejected" && recoverable(crmRes.reason) && outboxConfigured()) {
    try { await enqueueOutbox(lead); delivered.push("crm_outbox"); }
    catch (e) { console.error(JSON.stringify({ event: "lead.outbox_failed", leadId: lead.leadId, reason: (e as Error).message })); }
  }
  const missed = critical.filter((s) => !delivered.includes(s.name) && !(s.name === "sru_crm" && delivered.includes("crm_outbox"))).map((s) => s.name);
  if (delivered.length > 0 && missed.length > 0) {
    // Partial delivery: structured, personal-data-free diagnostic so the gap can be reconciled by submission id.
    console.error(JSON.stringify({ event: "lead.partial_delivery", leadId: lead.leadId, delivered, missed }));
  }

  if (delivered.length === 0) {
    // Free the dedupe slots so the student can retry.
    await Promise.allSettled([del(dedupeKey), idemKey ? del(idemKey) : Promise.resolve()]);
    return {
      ok: false,
      status: 502,
      code: "DELIVERY_FAILED",
      message: "We could not save your enquiry just now. Please try again in a moment or message us on WhatsApp.",
    };
  }

  // Follow-up automations run after the lead is safely stored; failures never block the student.
  const aux = sinks.filter((s) => !s.critical);
  const auxResults = await Promise.allSettled(aux.map((s) => s.run(lead, ctx)));
  auxResults.forEach((r, i) => {
    if (r.status === "rejected") console.error(`[lead] aux ${aux[i].name} failed:`, (r.reason as Error)?.message);
  });

  // Report the independent Formspree copy's outcome (delivered / failed / ambiguous) to the CRM. Best-effort and bounded: it can never fail the student's request.
  let mirror: ProcessResult["mirror"];
  if (ctx.mirror) {
    mirror = ctx.mirror.status === "DELIVERED" ? "delivered" : ctx.mirror.status === "FAILED" ? "failed" : "ambiguous";
    if (mirror === "failed") await setIfAbsent(`mf:${lead.leadId}`, "1", 900).catch(() => null);        // allows exactly one browser fallback acknowledgement
    await reportMirror(lead.leadId, ctx.mirror);
  }

  return { ok: true, status: 200, leadId: lead.leadId, duplicate: false, delivered, mirror };
}
