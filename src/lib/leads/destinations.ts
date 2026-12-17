import { leadConfig } from "@/config/leads";
import type { LeadPayload, SubmitResult } from "./types";

/**
 * Lead destinations. Formspree is the active one. A CRM destination is deliberately NOT implemented in the browser:
 * CRM credentials must never ship to a client. When the SRU Admissions CRM is ready, enable server delivery
 * (NEXT_PUBLIC_LEAD_DELIVERY=server) and configure CRM_LEAD_ENDPOINT / CRM_LEAD_TOKEN on the server pipeline; it forwards
 * with `submission_id` as the idempotency key so Formspree and the CRM never create duplicate records.
 */

const FORMSPREE_BUSY = "Our enquiry service is busy right now. Please try again in a minute.";

interface FormspreeReply {
  ok?: boolean;
  errors?: { field?: string; message?: string }[];
  error?: string;
}

async function postFormspree(payload: LeadPayload, consentText: string): Promise<SubmitResult> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), leadConfig.timeoutMs);
  try {
    const res = await fetch(leadConfig.formspreeEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        ...payload,
        consent_text: consentText,
        _subject: `SRU Admissions ${payload.admission_year || "2027"}: ${payload.enquiry_type.replace(/_/g, " ")} – ${payload.interested_program || "program not chosen"}`,
        // Formspree honeypot: must stay empty. Real people never see this field.
        _gotcha: "",
      }),
      signal: ctl.signal,
    });
    const data = (await res.json().catch(() => null)) as FormspreeReply | null;
    if (res.ok && data?.ok !== false && !data?.errors?.length) return { ok: true, submissionId: payload.submission_id, duplicate: false };
    if (res.status === 429) return { ok: false, code: "rate_limited", message: FORMSPREE_BUSY };
    if (res.status === 422 || res.status === 400) {
      return { ok: false, code: "rejected", message: "We could not accept these details. Please check them and try again." };
    }
    if (res.status === 404 || res.status === 403) {
      return { ok: false, code: "not_configured", message: "Online enquiries are temporarily unavailable. Please try again later." };
    }
    return { ok: false, code: "rejected", message: "We could not send your enquiry. Your details are still here, so please try again." };
  } catch (e) {
    const aborted = (e as Error).name === "AbortError";
    return {
      ok: false,
      code: aborted ? "timeout" : "network",
      message: aborted
        ? "The request took too long. Please check your connection and try again."
        : "We could not reach the server. Please check your internet connection and try again.",
    };
  } finally {
    clearTimeout(timer);
  }
}

async function browserMirrorFallback(payload: LeadPayload, consentText: string): Promise<void> {
  try {
    const r = await postFormspree(payload, consentText);
    const status = r.ok ? "delivered" : r.code === "timeout" || r.code === "network" ? "ambiguous" : "failed";
    await fetch("/api/leads/mirror-ack", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ submission_id: payload.submission_id, status }), keepalive: true });
  } catch { /* best effort — the CRM already has the enquiry */ }
}

/** Server pipeline (/api/leads): same payload, plus the server-side protections and optional CRM fan-out. */
async function postServer(payload: LeadPayload, consentText: string): Promise<SubmitResult> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), leadConfig.timeoutMs + 5000);
  try {
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ payload, consentText }),
      signal: ctl.signal,
    });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; duplicate?: boolean; message?: string; mirror?: "delivered" | "failed" | "ambiguous" };
    if (res.ok && data.ok) {
      // The enquiry is safely saved. If the server's own Formspree copy DEFINITELY failed, send the backup copy from the browser (same submission id) and tell
      // the server how it went. Never on "ambiguous": Formspree may already hold it, and re-sending would create a duplicate. Never affects the student's result.
      if (data.mirror === "failed") void browserMirrorFallback(payload, consentText);
      return { ok: true, submissionId: payload.submission_id, duplicate: Boolean(data.duplicate) };
    }
    return { ok: false, code: res.status === 429 ? "rate_limited" : "rejected", message: data.message || "Something went wrong. Please try again." };
  } catch (e) {
    const aborted = (e as Error).name === "AbortError";
    return {
      ok: false,
      code: aborted ? "timeout" : "network",
      message: aborted ? "The request took too long. Please try again." : "We could not reach the server. Please check your internet connection and try again.",
    };
  } finally {
    clearTimeout(timer);
  }
}

export function deliver(payload: LeadPayload, extra: { consentText: string }): Promise<SubmitResult> {
  return leadConfig.delivery === "server" ? postServer(payload, extra.consentText) : postFormspree(payload, extra.consentText);
}
