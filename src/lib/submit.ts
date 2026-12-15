"use client";
import { getAttribution } from "./attribution";
import { toE164India } from "./leads/phone";
import { enquiryTypeFor, type EnquiryType, type LeadIntent, type LeadPayload, type SubmitResult } from "./leads/types";
import { deliver } from "./leads/destinations";
import { track } from "./tracking";
import { EVENTS } from "@/config/analytics";
import { consentText, consentVersion } from "@/config/forms";
import { leadConfig } from "@/config/leads";

export type { SubmitResult } from "./leads/types";

export const LEAD_STORE_KEY = "sru_lead_v1";
const RECENT_KEY = "sru_recent_v1";

export interface StoredLead {
  leadId: string;
  eventId: string;
  type: EnquiryType;
  name: string;
  program: string;
  duplicate: boolean;
}

/** What the forms hand over. Anything optional may be empty. */
export interface LeadFormValues {
  fullName: string;
  mobile: string;
  email?: string;
  state?: string;
  city?: string;
  qualification?: string;
  program: string;
  admissionYear?: string;
  preferredLanguage?: string;
  preferredTime?: string;
  percentage?: string;
  consent: boolean;
}

export function newSubmissionId(): string {
  const id = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
  return `SRU27-${id.replace(/-/g, "").slice(0, 20).toUpperCase()}`;
}

/** Builds the centralised lead record from form values + attribution. Pure apart from reading window/session state. */
export function buildLeadPayload(intent: LeadIntent, v: LeadFormValues, submissionId: string): LeadPayload {
  const a = getAttribution();
  return {
    source: "website",
    submission_id: submissionId,
    enquiry_type: enquiryTypeFor[intent],
    student_name: v.fullName.replace(/\s+/g, " ").trim(),
    mobile_number: toE164India(v.mobile),
    email: (v.email || "").trim(),
    state: v.state || "",
    city_or_district: (v.city || "").trim(),
    qualification: v.qualification || "",
    interested_program: v.program || "",
    admission_year: v.admissionYear || "",
    preferred_language: v.preferredLanguage || "",
    preferred_call_time: v.preferredTime || "",
    previous_percentage: v.percentage || "",
    consent: v.consent === true,
    consent_text_version: consentVersion,
    utm_source: a.utm_source || "",
    utm_medium: a.utm_medium || "",
    utm_campaign: a.utm_campaign || "",
    utm_content: a.utm_content || "",
    utm_term: a.utm_term || "",
    page_url: window.location.href,
    referrer: a.referrer || "",
    submission_timestamp: new Date().toISOString(),
  };
}

const inFlight = new Set<string>();

function recentKey(p: LeadPayload) {
  return `${p.mobile_number}|${p.interested_program}|${p.enquiry_type}`;
}
function wasRecentlySent(p: LeadPayload): boolean {
  try {
    const map = JSON.parse(sessionStorage.getItem(RECENT_KEY) || "{}") as Record<string, number>;
    const t = map[recentKey(p)];
    return Boolean(t && Date.now() - t < leadConfig.duplicateWindowMs);
  } catch {
    return false;
  }
}
function markSent(p: LeadPayload) {
  try {
    const map = JSON.parse(sessionStorage.getItem(RECENT_KEY) || "{}") as Record<string, number>;
    map[recentKey(p)] = Date.now();
    sessionStorage.setItem(RECENT_KEY, JSON.stringify(map));
  } catch {}
}

/** Conversion events fire here, once per submission, and only after a destination confirmed receipt. */
function recordSuccess(p: LeadPayload, name: string) {
  const params = { lead_id: p.submission_id, event_id: p.submission_id, course: p.interested_program };
  track(EVENTS.leadSuccess, params, p.submission_id);
  if (p.enquiry_type === "counselling_request" || p.enquiry_type === "parent_enquiry") track(EVENTS.counsellingRequest, params, p.submission_id);
  if (p.enquiry_type === "scholarship_enquiry") track(EVENTS.scholarshipEnquiry, params, p.submission_id);
  if (p.enquiry_type === "brochure_request") track(EVENTS.brochureRequest, params, p.submission_id);
  try {
    const stored: StoredLead = { leadId: p.submission_id, eventId: p.submission_id, type: p.enquiry_type, name, program: p.interested_program, duplicate: false };
    sessionStorage.setItem(LEAD_STORE_KEY, JSON.stringify(stored));
  } catch {}
}

/**
 * The one entry point for every lead form.
 *  - success is returned ONLY when a destination confirmed receipt (never optimistic);
 *  - the same submissionId is reused on retries so downstream systems can de-duplicate;
 *  - concurrent calls for the same submissionId are ignored (duplicate-click protection).
 */
export async function submitLead(args: {
  intent: LeadIntent;
  values: LeadFormValues;
  submissionId: string;
  startedAt: number;
  /** Value of the hidden honeypot input. Non-empty means a bot. */
  honeypot?: string;
}): Promise<SubmitResult> {
  const { intent, values, submissionId, startedAt, honeypot = "" } = args;
  if (inFlight.has(submissionId)) return { ok: false, code: "validation", message: "Your enquiry is already being sent." };

  // Bots fill hidden fields. Acknowledge silently and send nothing.
  if (honeypot) return { ok: true, submissionId, duplicate: true };
  if (Date.now() - startedAt < leadConfig.minFillMs) {
    return { ok: false, code: "validation", message: "Please review your details and submit again." };
  }
  if (!values.consent) return { ok: false, code: "validation", message: "Please tick the consent box so we can contact you." };

  const payload = buildLeadPayload(intent, values, submissionId);
  if (!payload.mobile_number) return { ok: false, code: "validation", message: "Enter a valid 10-digit Indian mobile number." };

  if (wasRecentlySent(payload)) return { ok: true, submissionId, duplicate: true };

  inFlight.add(submissionId);
  try {
    const res = await deliver(payload, { consentText });
    if (res.ok) {
      markSent(payload);
      recordSuccess(payload, payload.student_name);
    }
    return res;
  } finally {
    inFlight.delete(submissionId);
  }
}
