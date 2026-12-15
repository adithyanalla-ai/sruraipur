import { z } from "zod";
import { indianStates, qualifications, admissionYears } from "@/config/forms";
import { programOptions } from "@/config/courses";

/** Accepts 10-digit Indian mobiles (6-9 start), optionally prefixed with +91 / 91 / 0. */
export const INDIAN_MOBILE = /^(?:\+?91[\s-]?|0)?[6-9]\d{9}$/;

export function normaliseMobile(raw: string): string {
  const d = raw.replace(/[\s()-]/g, "");
  const m = d.match(/^(?:\+?91|0)?([6-9]\d{9})$/);
  return m ? m[1] : "";
}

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
  .refine((v) => INDIAN_MOBILE.test(v.replace(/[\s()-]/g, "")), "Enter a valid 10-digit Indian mobile number");

export const leadTypes = ["enquiry", "counselling", "scholarship", "brochure"] as const;
export type LeadType = (typeof leadTypes)[number];

/** Enquiry / counselling / brochure form. */
export const enquirySchema = z.object({
  fullName: name,
  mobile,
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

const attribution = z.object({
  source: z.string().max(120).optional(),
  campaign: z.string().max(160).optional(),
  utm_source: z.string().max(120).optional(),
  utm_medium: z.string().max(120).optional(),
  utm_campaign: z.string().max(160).optional(),
  utm_content: z.string().max(160).optional(),
  utm_term: z.string().max(160).optional(),
  gclid: z.string().max(200).optional(),
  fbclid: z.string().max(200).optional(),
  landingPath: z.string().max(300).optional(),
  referrer: z.string().max(300).optional(),
});
export type Attribution = z.infer<typeof attribution>;

/** What the browser POSTs to /api/leads. */
export const submissionSchema = z.object({
  type: z.enum(leadTypes),
  fields: z.record(z.string(), z.union([z.string(), z.boolean()])),
  attribution: attribution.default({}),
  consentText: z.string().max(600),
  consentVersion: z.string().max(40),
  /** Anti-spam */
  hp: z.string().max(200).optional().default(""),
  startedAt: z.number(),
  /** Client-generated id for GA/Meta event de-duplication + idempotency. */
  eventId: z.string().min(8).max(64),
  trackingConsent: z.boolean().optional().default(false),
  fbp: z.string().max(100).optional(),
  fbc: z.string().max(200).optional(),
});
export type Submission = z.infer<typeof submissionSchema>;
