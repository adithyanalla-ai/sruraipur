import { contact, hasWhatsApp } from "@/config/contact";
import { marketing } from "@/config/marketing";
import { university } from "@/config/university";

export function whatsappMessage(program?: string | null) {
  if (program && program !== "Not sure yet") {
    return `Hello, I am interested in admissions at ${university.name} for ${university.admissionYear}, particularly the ${program} program. Please share details about courses, fees, eligibility and scholarship opportunities.`;
  }
  return marketing.whatsappBaseMessage;
}

export function whatsappUrl(program?: string | null) {
  if (!hasWhatsApp) return "";
  return `https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(whatsappMessage(program))}`;
}
