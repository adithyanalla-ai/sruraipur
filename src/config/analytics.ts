/** Analytics & ad tracking IDs. Empty = integration disabled (no script is loaded). */
export const analytics = {
  gtmId: process.env.NEXT_PUBLIC_GTM_ID || "",
  ga4Id: process.env.NEXT_PUBLIC_GA4_ID || "",
  metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID || "",
  googleAdsId: process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || "",
  googleAdsLeadLabel: process.env.NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL || "",
  clarityId: process.env.NEXT_PUBLIC_CLARITY_ID || "",
};

export const anyAnalyticsConfigured = Object.values(analytics).some(Boolean);

/** Canonical event names used across the site (one place, so GTM triggers stay stable). */
export const EVENTS = {
  pageView: "page_view",
  viewProgram: "view_program",
  courseSelect: "course_selected",
  formStart: "form_started",
  leadSuccess: "lead_submitted",
  whatsappClick: "whatsapp_clicked",
  counsellingRequest: "counselling_requested",
  scholarshipEnquiry: "scholarship_enquiry",
  brochureRequest: "brochure_requested",
  applicationClick: "application_link_clicked",
} as const;
export type EventName = (typeof EVENTS)[keyof typeof EVENTS];
