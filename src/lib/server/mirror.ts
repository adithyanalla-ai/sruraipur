import "server-only";

/**
 * Formspree is the independent SECONDARY copy of every enquiry; the CRM is the primary store.
 * This module classifies Formspree's answer honestly and reports the per-channel outcome to the CRM.
 *
 *   DELIVERED  HTTP 2xx and the body does not say otherwise.
 *   FAILED     Formspree definitely did not take it (4xx / 5xx / body says not ok) → safe to re-send.
 *   AMBIGUOUS  Timeout / network drop / unreadable answer: Formspree may already hold it → NEVER re-sent automatically (avoids duplicates).
 *
 * Only a fixed vocabulary is ever reported or logged — never response bodies, names, phone numbers or e-mails.
 */
export type MirrorStatus = "DELIVERED" | "FAILED" | "AMBIGUOUS";
export interface MirrorOutcome { status: MirrorStatus; httpStatus?: number; errorClass?: string; at: string }

export class MirrorFailure extends Error {
  constructor(public outcome: MirrorOutcome) { super(`formspree ${outcome.status.toLowerCase()}${outcome.errorClass ? `:${outcome.errorClass}` : ""}`); }
}

const siteOrigin = () => (process.env.NEXT_PUBLIC_SITE_URL || "https://sruraipur.vercel.app").replace(/\/+$/, "");

export function classify(httpStatus: number, body: unknown): Omit<MirrorOutcome, "at"> {
  const b = (body && typeof body === "object" ? body : {}) as { ok?: unknown; errors?: unknown; error?: unknown };
  if (httpStatus >= 200 && httpStatus < 300) {
    if (b.ok === false || (Array.isArray(b.errors) && b.errors.length > 0) || b.error) return { status: "FAILED", httpStatus, errorClass: "rejected" };
    return { status: "DELIVERED", httpStatus };
  }
  const errorClass = httpStatus === 429 ? "rate_limited" : httpStatus === 403 ? "forbidden" : httpStatus === 404 ? "not_found" : httpStatus >= 500 ? "server_error" : "rejected";
  return { status: "FAILED", httpStatus, errorClass };
}

async function once(url: string, body: Record<string, unknown>, timeoutMs: number): Promise<MirrorOutcome> {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: "POST", signal: ctl.signal, cache: "no-store", redirect: "follow",
      // A server-side request has no browser headers. Send the same identifying ones a browser submission carries, so Formspree can attribute it to the site.
      headers: { "Content-Type": "application/json", Accept: "application/json", Origin: siteOrigin(), Referer: `${siteOrigin()}/`, "User-Agent": "Mozilla/5.0 (compatible; SRU-Admissions-Server/1.0)" },
      body: JSON.stringify({ ...body, _gotcha: "" }),               // anti-spam honeypot stays in place and empty
    });
    let json: unknown = null; try { json = await res.json(); } catch { /* non-JSON body */ }
    return { ...classify(res.status, json), at: new Date().toISOString() };
  } catch (e) {
    return { status: "AMBIGUOUS", errorClass: (e as Error)?.name === "AbortError" ? "timeout" : "network", at: new Date().toISOString() };
  } finally { clearTimeout(t); }
}

/** One attempt; a SECOND attempt only after a definite 5xx/429 (Formspree did not take it). Ambiguous results are never repeated. */
export async function sendFormspree(url: string, body: Record<string, unknown>, timeoutMs = Number(process.env.LEAD_MIRROR_TIMEOUT_MS) || 9000): Promise<MirrorOutcome> {
  const first = await once(url, body, timeoutMs);
  if (first.status === "FAILED" && (first.errorClass === "server_error" || first.errorClass === "rate_limited")) {
    await new Promise((r) => setTimeout(r, 400));
    return once(url, body, timeoutMs);
  }
  return first;
}

/** Derive the CRM delivery-report URL from the ingestion endpoint (…/api/leads/website → …/api/leads/website/delivery). */
export const crmDeliveryUrl = () => (process.env.CRM_LEAD_ENDPOINT ? `${process.env.CRM_LEAD_ENDPOINT.replace(/\/+$/, "")}/delivery` : null);

/** Best-effort, bounded report of the Formspree outcome to the CRM. Never throws; failures are logged without personal data. */
export async function reportMirror(submissionId: string, o: MirrorOutcome, via: "server" | "browser" = "server"): Promise<boolean> {
  const url = crmDeliveryUrl(); if (!url || !process.env.CRM_LEAD_TOKEN) return false;
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 4000);
  try {
    const res = await fetch(url, {
      method: "POST", signal: ctl.signal, cache: "no-store",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.CRM_LEAD_TOKEN}` },
      body: JSON.stringify({ submission_id: submissionId, channel: "FORMSPREE", status: o.status, http_status: o.httpStatus ?? null, error_class: o.errorClass ?? null, via }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return true;
  } catch (e) {
    console.error(JSON.stringify({ event: "lead.delivery_report_failed", leadId: submissionId, reason: (e as Error).message }));
    return false;
  } finally { clearTimeout(t); }
}
