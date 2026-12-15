import { z } from "zod";
import { indianStates, qualifications, admissionYears } from "@/config/forms";
import { programOptions } from "@/config/courses";

import { INDIAN_MOBILE, normaliseMobile, isValidIndianMobile } from "./leads/phone";
export { INDIAN_MOBILE, normaliseMobile };

const name = z
  .string()
  .trim()
  .min(2, "Please enter your full name")
  .max(80, "Name is too long")
  .regex(/^[\p{L}\p{M}][\p{L}\p{M}\s.'-]*$/u, "Name should contain letters only");

const mobile = z
  .string()
  .trim()
  .min(1, "Please enter your mobile number")
  .refine(isValidIndianMobile, "Enter a valid 10-digit Indian mobile number");

export const preferredLanguages = ["English", "Hindi", "Other"] as const;

/** Enquiry / counselling / brochure form. */
export const enquirySchema = z.object({
  fullName: name,
  mobile,
  email: z
    .string()
    .trim()
    .max(120)
    .refine((v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), "Enter a valid email address or leave it blank")
    .optional(),
  state: z.enum(indianStates as [string, ...string[]], { errorMap: () => ({ message: "Please select your state" }) }),
  city: z.string().trim().min(2, "Please enter your city or district").max(60),
  qualification: z.enum(qualifications as [string, ...string[]], {
    errorMap: () => ({ message: "Please select your qualification" }),
  }),
  program: z.enum(programOptions as [string, ...string[]], {
    errorMap: () => ({ message: "Please select a program" }),
  }),
  admissionYear: z.enum(admissionYears as [string, ...string[]]),
  preferredTime: z.enum(["", "Morning", "Afternoon", "Evening"]).optional(),
  preferredLanguage: z.enum(["", ...preferredLanguages]).optional(),
  consent: z.literal(true, { errorMap: () => ({ message: "Please tick the consent box so we can contact you" }) }),
});
export type EnquiryValues = z.infer<typeof enquirySchema>;

/** Scholarship enquiry form. */
export const scholarshipSchema = z.object({
  fullName: name,
  mobile,
  qualification: z.enum(qualifications as [string, ...string[]], {
    errorMap: () => ({ message: "Please select your qualification" }),
  }),
  percentage: z
    .string()
    .trim()
    .min(1, "Please enter your previous percentage")
    .refine((v) => /^\d{1,3}(\.\d{1,2})?$/.test(v) && parseFloat(v) >= 0 && parseFloat(v) <= 100, "Enter a value between 0 and 100"),
  program: z.enum(programOptions as [string, ...string[]], {
    errorMap: () => ({ message: "Please select a program" }),
  }),
  consent: z.literal(true, { errorMap: () => ({ message: "Please tick the consent box so we can contact you" }) }),
});
export type ScholarshipValues = z.infer<typeof scholarshipSchema>;

/** Unified lead record as POSTed by the browser to /api/leads when NEXT_PUBLIC_LEAD_DELIVERY=server. */
const str = (n: number) => z.string().max(n).default("");
export const leadPayloadSchema = z.object({
  source: z.literal("website"),
  submission_id: z.string().min(8).max(64),
  enquiry_type: z.enum(["admission_enquiry", "course_enquiry", "scholarship_enquiry", "brochure_request", "counselling_request", "parent_enquiry"]),
  student_name: name,
  mobile_number: mobile,
  email: str(120),
  state: str(60),
  city_or_district: str(60),
  qualification: str(120),
  interested_program: z.string().min(1).max(60),
  admission_year: str(8),
  preferred_language: str(20),
  preferred_call_time: str(20),
  previous_percentage: str(8),
  consent: z.literal(true),
  consent_text_version: str(40),
  utm_source: str(120),
  utm_medium: str(120),
  utm_campaign: str(160),
  utm_content: str(160),
  utm_term: str(160),
  page_url: str(400),
  referrer: str(300),
  submission_timestamp: str(40),
});
export type LeadPayloadInput = z.infer<typeof leadPayloadSchema>;

export const serverSubmissionSchema = z.object({
  payload: leadPayloadSchema,
  consentText: z.string().max(800),
});
