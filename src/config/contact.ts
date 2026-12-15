/**
 * Contact details. Phone / WhatsApp / application and brochure links come from environment variables so nothing is invented.
 * Email and Instagram default to the official SRU admissions accounts and can be overridden by environment variables.
 * If a value is empty the related button / row is hidden rather than showing a fake number.
 */
const digits = (v?: string) => (v || "").replace(/\D/g, "");

export const contact = {
  /** E.164 digits without '+', e.g. 919876543210 */
  whatsappNumber: digits(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER),
  phone: process.env.NEXT_PUBLIC_ADMISSIONS_PHONE || "",
  email: process.env.NEXT_PUBLIC_ADMISSIONS_EMAIL || "sruraipurofficial@gmail.com",
  applicationUrl: process.env.NEXT_PUBLIC_APPLICATION_URL || "",
  brochureUrl: process.env.NEXT_PUBLIC_BROCHURE_URL || "",
  social: {
    facebook: process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK || "",
    instagram: process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM || "https://www.instagram.com/sruraipurofficial/",
    youtube: process.env.NEXT_PUBLIC_SOCIAL_YOUTUBE || "",
    linkedin: process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN || "",
  },
};

export const hasWhatsApp = contact.whatsappNumber.length >= 10;
