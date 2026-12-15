/** Intent = which UI opened the form. EnquiryType = the value written to the lead record. */
export type LeadIntent = "enquiry" | "course" | "counselling" | "parent" | "scholarship" | "brochure";

export const ENQUIRY_TYPES = [
  "admission_enquiry",
  "course_enquiry",
  "scholarship_enquiry",
  "brochure_request",
  "counselling_request",
  "parent_enquiry",
] as const;
export type EnquiryType = (typeof ENQUIRY_TYPES)[number];

export const enquiryTypeFor: Record<LeadIntent, EnquiryType> = {
  enquiry: "admission_enquiry",
  course: "course_enquiry",
  scholarship: "scholarship_enquiry",
  brochure: "brochure_request",
  counselling: "counselling_request",
  parent: "parent_enquiry",
};

/**
 * The single, centralised lead record. Every form produces exactly this shape, whichever destination receives it
 * (Formspree today; the SRU Admissions CRM later). `submission_id` is the idempotency key: a retry of the same
 * submission carries the same id so downstream systems can drop duplicates.
 */
export interface LeadPayload {
  source: "website";
  submission_id: string;
  enquiry_type: EnquiryType;
  student_name: string;
  /** E.164, e.g. +919876543210 */
  mobile_number: string;
  email: string;
  state: string;
  city_or_district: string;
  qualification: string;
  interested_program: string;
  admission_year: string;
  preferred_language: string;
  preferred_call_time: string;
  previous_percentage: string;
  consent: boolean;
  consent_text_version: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
  utm_term: string;
  page_url: string;
  referrer: string;
  /** ISO 8601 */
  submission_timestamp: string;
}

export type SubmitResult =
  | { ok: true; submissionId: string; duplicate: boolean }
  | { ok: false; message: string; code: "network" | "timeout" | "rejected" | "rate_limited" | "not_configured" | "validation" };
