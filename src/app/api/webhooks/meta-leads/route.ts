import { NextResponse, type NextRequest } from "next/server";
import crypto from "node:crypto";
import { acceptLead, newLeadId, type Lead } from "@/lib/server/pipeline";
import { normaliseMobile } from "@/lib/schemas";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Meta Lead Ads → same pipeline as the website form.
 * DISABLED unless META_LEADS_VERIFY_TOKEN, META_APP_SECRET and META_PAGE_ACCESS_TOKEN are set.
 * Not tested against a live Meta account. Verify in Meta's webhook test tool before running ads.
 */
export async function GET(req: NextRequest) {
  const token = process.env.META_LEADS_VERIFY_TOKEN;
  const sp = req.nextUrl.searchParams;
  if (!token || sp.get("hub.mode") !== "subscribe" || sp.get("hub.verify_token") !== token) {
    return new NextResponse("Forbidden", { status: 403 });
  }
  return new NextResponse(sp.get("hub.challenge") || "", { status: 200 });
}

export async function POST(req: NextRequest) {
  const secret = process.env.META_APP_SECRET;
  const pageToken = process.env.META_PAGE_ACCESS_TOKEN;
  if (!secret || !pageToken) return NextResponse.json({ ok: false, message: "Meta lead webhook not configured" }, { status: 503 });

  const rawBody = await req.text();
  const sig = req.headers.get("x-hub-signature-256") || "";
  const expected = "sha256=" + crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return new NextResponse("Forbidden", { status: 403 });

  let payload: { entry?: { changes?: { field?: string; value?: { leadgen_id?: string; ad_id?: string; form_id?: string } }[] }[] };
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const ids = new Set<string>();
  for (const e of payload.entry || []) for (const c of e.changes || []) if (c.field === "leadgen" && c.value?.leadgen_id) ids.add(c.value.leadgen_id);

  let failed = 0;
  for (const id of ids) {
    try {
      const res = await fetch(`https://graph.facebook.com/v21.0/${id}?access_token=${encodeURIComponent(pageToken)}`, { cache: "no-store" });
      if (!res.ok) throw new Error(`Graph ${res.status}`);
      const j = (await res.json()) as { field_data?: { name: string; values: string[] }[]; campaign_name?: string };
      const get = (...keys: string[]) => {
        for (const k of keys) {
          const f = j.field_data?.find((x) => x.name.toLowerCase() === k);
          if (f?.values?.[0]) return f.values[0];
        }
        return "";
      };
      const mobile = normaliseMobile(get("phone_number", "phone", "mobile_number"));
      const fullName = get("full_name", "name");
      if (!mobile || !fullName) throw new Error("Lead missing name or valid mobile");
      const now = new Date().toISOString();
      const lead: Lead = {
        leadId: newLeadId(),
        origin: "meta_lead_ads",
        type: "enquiry",
        fullName,
        mobile,
        city: get("city"),
        state: get("state"),
        qualification: get("qualification", "current_educational_qualification"),
        program: get("program", "course", "interested_program") || "Not sure yet",
        source: "meta",
        campaign: j.campaign_name || "",
        utm_source: "meta",
        utm_medium: "lead_ads",
        createdAt: now,
        // Consent was collected on Meta's form (its privacy-policy disclosure). Recorded as such.
        consent: { given: true, text: "Collected via Meta Lead Ad form", version: "meta-lead-form", at: now },
        ipHash: "",
      };
      const r = await acceptLead(lead, `meta:${id}`);
      if (!r.ok) failed++;
    } catch (e) {
      failed++;
      console.error("[meta-leads]", (e as Error).message);
    }
  }
  // Non-2xx makes Meta retry, which is what we want for failures.
  return NextResponse.json({ ok: failed === 0, processed: ids.size, failed }, { status: failed ? 502 : 200 });
}
