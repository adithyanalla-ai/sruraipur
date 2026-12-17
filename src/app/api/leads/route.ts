import { NextResponse, type NextRequest } from "next/server";
import { serverSubmissionSchema } from "@/lib/schemas";
import { normaliseMobile } from "@/lib/leads/phone";
import { acceptLead, rateLimit, sha, type Lead } from "@/lib/server/pipeline";

/**
 * Optional server pipeline. The browser only calls this when NEXT_PUBLIC_LEAD_DELIVERY=server.
 * Default flow is browser → Formspree directly (see src/lib/leads/destinations.ts).
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

function clientIp(req: NextRequest) {
  return (req.headers.get("x-forwarded-for")?.split(",")[0] || req.headers.get("x-real-ip") || "0.0.0.0").trim();
}

function sameOrigin(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (!origin) return true; // non-browser clients are still subject to every other check
  try {
    const o = new URL(origin);
    const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || "";
    if (o.host === host) return true;
    const site = process.env.NEXT_PUBLIC_SITE_URL;
    return Boolean(site && new URL(site).host === o.host);
  } catch {
    return false;
  }
}

const TYPE_MAP = {
  admission_enquiry: "enquiry",
  course_enquiry: "enquiry",
  parent_enquiry: "counselling",
  counselling_request: "counselling",
  scholarship_enquiry: "scholarship",
  brochure_request: "brochure",
} as const;

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return json({ ok: false, message: "Request not allowed." }, 403);
  if (Number(req.headers.get("content-length") || 0) > 12_000) return json({ ok: false, message: "Request too large." }, 413);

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
  const parsed = serverSubmissionSchema.safeParse(raw);
  if (!parsed.success) return json({ ok: false, message: "Please check your details and try again." }, 422);
  const { payload: p, consentText } = parsed.data;

  const lead: Lead = {
    leadId: p.submission_id,
    origin: "website",
    type: TYPE_MAP[p.enquiry_type],
    enquiryType: p.enquiry_type,
    email: p.email || undefined,
    preferredLanguage: p.preferred_language || undefined,
    fullName: p.student_name.replace(/\s+/g, " ").trim(),
    mobile: normaliseMobile(p.mobile_number),
    state: p.state || undefined,
    city: p.city_or_district || undefined,
    qualification: p.qualification || undefined,
    percentage: p.previous_percentage || undefined,
    program: p.interested_program,
    admissionYear: p.admission_year || undefined,
    preferredTime: p.preferred_call_time || undefined,
    source: p.utm_source || (p.referrer ? "referral" : "direct"),
    campaign: p.utm_campaign,
    utm_source: p.utm_source || undefined,
    utm_medium: p.utm_medium || undefined,
    utm_campaign: p.utm_campaign || undefined,
    utm_content: p.utm_content || undefined,
    utm_term: p.utm_term || undefined,
    landingPath: p.page_url || undefined,
    referrer: p.referrer || undefined,
    createdAt: new Date().toISOString(),
    consent: { given: true, text: consentText, version: p.consent_text_version, at: new Date().toISOString() },
    ipHash: sha(ip + (process.env.LEAD_WEBHOOK_SECRET || "sru")).slice(0, 24),
  };

  const outcome = await acceptLead(lead, p.submission_id);
  if (!outcome.ok) return json({ ok: false, code: outcome.code, message: outcome.message }, outcome.status);
  return json({ ok: true, duplicate: Boolean(outcome.duplicate), mirror: outcome.mirror });
}

/** Lightweight health/config probe (no secrets, no personal data). */
export async function GET() {
  const { integrationStatus } = await import("@/lib/server/pipeline");
  const s = integrationStatus();
  return json({ acceptingLeads: s.critical.length > 0, deliveryChannels: s.critical.length, sharedStore: s.sharedStore });
}
