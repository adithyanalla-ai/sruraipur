import { NextResponse, type NextRequest } from "next/server";
import { submissionSchema, enquirySchema, scholarshipSchema, normaliseMobile } from "@/lib/schemas";
import { acceptLead, newLeadId, rateLimit, sha, sendMetaCapiLead, type Lead } from "@/lib/server/pipeline";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const json = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

function clientIp(req: NextRequest) {
  return (req.headers.get("x-forwarded-for")?.split(",")[0] || req.headers.get("x-real-ip") || "0.0.0.0").trim();
}

function sameOrigin(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (!origin) return true; // non-browser clients: still subject to every other check
  try {
    const o = new URL(origin);
    const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || "";
    if (o.host === host) return true;
    const site = process.env.NEXT_PUBLIC_SITE_URL;
    if (site && new URL(site).host === o.host) return true;
    return false;
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return json({ ok: false, message: "Request not allowed." }, 403);

  const len = Number(req.headers.get("content-length") || 0);
  if (len > 12_000) return json({ ok: false, message: "Request too large." }, 413);

  const ip = clientIp(req);
  if (!(await rateLimit(ip))) {
    return json({ ok: false, code: "RATE_LIMITED", message: "Too many attempts. Please wait a few minutes and try again." }, 429);
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return json({ ok: false, message: "Invalid request." }, 400);
  }

  const parsed = submissionSchema.safeParse(raw);
  if (!parsed.success) return json({ ok: false, message: "Invalid request." }, 400);
  const sub = parsed.data;

  // Honeypot: pretend success to bots without doing any work.
  if (sub.hp) return json({ ok: true, leadId: "SRU27-ACCEPTED", duplicate: true });
  // Humans need more than ~2 seconds to fill a form.
  if (Date.now() - sub.startedAt < 2000) {
    return json({ ok: false, message: "Please review your details and submit again." }, 400);
  }

  // Server-side validation with the same schemas as the browser.
  const isScholarship = sub.type === "scholarship";
  const result = isScholarship ? scholarshipSchema.safeParse(sub.fields) : enquirySchema.safeParse(sub.fields);
  if (!result.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of result.error.issues) fieldErrors[String(issue.path[0] ?? "form")] = issue.message;
    return json({ ok: false, message: "Please correct the highlighted fields.", fieldErrors }, 422);
  }
  const f = result.data as Record<string, string | boolean | undefined>;
  const a = sub.attribution;
  const now = new Date().toISOString();

  const lead: Lead = {
    leadId: newLeadId(),
    origin: "website",
    type: sub.type,
    fullName: String(f.fullName).replace(/\s+/g, " ").trim(),
    mobile: normaliseMobile(String(f.mobile)),
    state: f.state as string | undefined,
    city: f.city as string | undefined,
    qualification: f.qualification as string,
    percentage: f.percentage as string | undefined,
    program: f.program as string,
    admissionYear: f.admissionYear as string | undefined,
    preferredTime: (f.preferredTime as string) || undefined,
    source: a.source || a.utm_source || (a.referrer ? "referral" : "direct"),
    campaign: a.campaign || a.utm_campaign || "",
    utm_source: a.utm_source,
    utm_medium: a.utm_medium,
    utm_campaign: a.utm_campaign,
    utm_content: a.utm_content,
    utm_term: a.utm_term,
    gclid: a.gclid,
    fbclid: a.fbclid,
    landingPath: a.landingPath,
    referrer: a.referrer,
    createdAt: now,
    consent: { given: true, text: sub.consentText, version: sub.consentVersion, at: now },
    ipHash: sha(ip + (process.env.LEAD_WEBHOOK_SECRET || "sru")).slice(0, 24),
  };

  const outcome = await acceptLead(lead, sub.eventId);
  if (!outcome.ok) {
    return json({ ok: false, code: outcome.code, message: outcome.message }, outcome.status);
  }

  // Server-side Meta conversion only for brand-new leads and only if the visitor accepted tracking.
  if (!outcome.duplicate && sub.trackingConsent) {
    sendMetaCapiLead({
      eventId: sub.eventId,
      sourceUrl: `${process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin}${a.landingPath || "/"}`,
      ip,
      ua: req.headers.get("user-agent") || "",
      fbp: sub.fbp,
      fbc: sub.fbc,
      program: lead.program,
      type: lead.type,
    }).catch((e) => console.error("[capi]", (e as Error).message));
  }

  return json({ ok: true, leadId: outcome.leadId, duplicate: Boolean(outcome.duplicate) });
}

/** Lightweight health/config probe (no secrets, no personal data). */
export async function GET() {
  const { integrationStatus } = await import("@/lib/server/pipeline");
  const s = integrationStatus();
  return json({ acceptingLeads: s.critical.length > 0, deliveryChannels: s.critical.length, sharedStore: s.sharedStore });
}
