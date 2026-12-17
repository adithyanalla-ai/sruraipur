import { leadConfig } from "@/config/leads";
import type { LeadPayload, SubmitResult } from "./types";

/**
 * Lead delivery. The browser talks ONLY to this site's server API; the CRM token and the database-outbox credentials exist only on the server.
 * `submission_id` is the idempotency key: a retry of the same submission carries the same id, so the CRM can never create a second record.
 */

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
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; duplicate?: boolean; message?: string };
    if (res.ok && data.ok) return { ok: true, submissionId: payload.submission_id, duplicate: Boolean(data.duplicate) };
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
  return postServer(payload, extra.consentText);
}
