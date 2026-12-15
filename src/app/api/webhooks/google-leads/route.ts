import { NextResponse, type NextRequest } from "next/server";
import { acceptLead, newLeadId, type Lead } from "@/lib/server/pipeline";
import { normaliseMobile } from "@/lib/schemas";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Google Ads lead-form extension webhook → same pipeline as the website form.
 * DISABLED unless GOOGLE_ADS_LEAD_FORM_KEY is set (must match the "key" configured in Google Ads).
 * Not tested against a live Google Ads account.
 */
export async function POST(req: NextRequest) {
  const key = process.env.GOOGLE_ADS_LEAD_FORM_KEY;
  if (!key) return NextResponse.json({ ok: false, message: "Google lead webhook not configured" }, { status: 503 });

  let p: {
    google_key?: string;
    lead_id?: string;
    campaign_id?: number | string;
    gcl_id?: string;
    user_column_data?: { column_id?: string; column_name?: string; string_value?: string }[];
  };
  try {
    p = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  if (p.google_key !== key) return new NextResponse("Forbidden", { status: 403 });

  const get = (...ids: string[]) =>
    p.user_column_data?.find((c) => ids.includes((c.column_id || "").toUpperCase()))?.string_value || "";
  const mobile = normaliseMobile(get("PHONE_NUMBER"));
  const fullName = get("FULL_NAME") || [get("FIRST_NAME"), get("LAST_NAME")].filter(Boolean).join(" ");
  if (!mobile || !fullName) return NextResponse.json({ ok: false, message: "Missing name or valid mobile" }, { status: 422 });

  const now = new Date().toISOString();
  const lead: Lead = {
    leadId: newLeadId(),
    origin: "google_ads",
    type: "enquiry",
    fullName,
    mobile,
    city: get("CITY"),
    state: get("REGION"),
    program: "Not sure yet",
    source: "google",
    campaign: String(p.campaign_id ?? ""),
    utm_source: "google",
    utm_medium: "lead_form",
    gclid: p.gcl_id,
    createdAt: now,
    consent: { given: true, text: "Collected via Google Ads lead form", version: "google-lead-form", at: now },
    ipHash: "",
  };
  const r = await acceptLead(lead, `google:${p.lead_id || lead.leadId}`);
  return NextResponse.json({ ok: r.ok }, { status: r.ok ? 200 : r.status });
}
