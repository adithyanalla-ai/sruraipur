"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Phone, Clock3, FileText } from "lucide-react";
import { LEAD_STORE_KEY, type StoredLead } from "@/lib/submit";
import { track } from "@/lib/tracking";
import { EVENTS } from "@/config/analytics";
import { contact, hasWhatsApp } from "@/config/contact";
import { whatsappUrl } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/ui/icons";

export function ThankYou() {
  const [lead, setLead] = useState<StoredLead | null | undefined>(undefined);

  useEffect(() => {
    let l: StoredLead | null = null;
    try {
      l = JSON.parse(sessionStorage.getItem(LEAD_STORE_KEY) || "null");
    } catch {}
    setLead(l);
    if (!l || l.duplicate) return; // direct visits and repeat submissions never fire a conversion
    const p = { lead_id: l.leadId, event_id: l.eventId, course: l.program };
    track(EVENTS.leadSuccess, p, l.leadId);
    if (l.type === "counselling") track(EVENTS.counsellingRequest, p, l.leadId);
    if (l.type === "scholarship") track(EVENTS.scholarshipEnquiry, p, l.leadId);
    if (l.type === "brochure") track(EVENTS.brochureRequest, p, l.leadId);
    // Re-run if consent is granted after landing here
    const again = () => {
      track(EVENTS.leadSuccess, p, l!.leadId);
      if (l!.type === "counselling") track(EVENTS.counsellingRequest, p, l!.leadId);
      if (l!.type === "scholarship") track(EVENTS.scholarshipEnquiry, p, l!.leadId);
      if (l!.type === "brochure") track(EVENTS.brochureRequest, p, l!.leadId);
    };
    window.addEventListener("sru:consent", again);
    return () => window.removeEventListener("sru:consent", again);
  }, []);

  if (lead === undefined) return <div className="min-h-[60dvh]" aria-busy="true" />;

  const first = lead?.name?.trim().split(/\s+/)[0];
  const program = lead?.program && lead.program !== "Not sure yet" ? lead.program : undefined;

  return (
    <section className="container-x py-16 sm:py-24">
      <div className="mx-auto max-w-2xl text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand text-white shadow-lift">
          <CheckCircle2 size={32} aria-hidden="true" />
        </span>
        <p className="eyebrow mt-8">{lead ? (lead.duplicate ? "Already received" : "Enquiry received") : "Admissions 2027"}</p>
        <h1 className="h-display mt-3 text-[clamp(2.2rem,6vw,3.6rem)]">
          {lead ? (
            <>Thank you{first ? <>, <span className="gradient-text">{first}</span></> : null}.</>
          ) : (
            <>Thank you for your <span className="gradient-text">interest.</span></>
          )}
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-muted">
          {lead
            ? lead.duplicate
              ? `We already have your enquiry${program ? ` about ${program}` : ""}. An admission counsellor will be in touch on the number you shared.`
              : `Your admission enquiry${program ? ` for ${program}` : ""} has reached our team. An admission counsellor will contact you on the number you shared.`
            : "If you have just submitted an enquiry, our counsellors will contact you shortly. You can also start a new enquiry below."}
        </p>

        {lead && (
          <ul className="mx-auto mt-10 grid max-w-xl gap-3 text-left sm:grid-cols-3">
            {[
              { Icon: Phone, t: "Keep your phone handy", d: "Calls may come from an unfamiliar number." },
              { Icon: FileText, t: "Prepare your marks", d: "Your latest marksheet helps with guidance." },
              { Icon: Clock3, t: "Ask anything", d: "Courses, eligibility, fees, scholarships." },
            ].map(({ Icon, t, d }) => (
              <li key={t} className="rounded-2xl border border-line bg-white p-4">
                <Icon size={20} className="text-orange" aria-hidden="true" />
                <p className="mt-2 text-sm font-bold">{t}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted">{d}</p>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          {hasWhatsApp && (
            <a href={whatsappUrl(program)} target="_blank" rel="noopener noreferrer" onClick={() => track(EVENTS.whatsappClick, { section: "thank-you", course: program })} className="btn-primary !bg-none !bg-[#25D366] !shadow-none">
              <WhatsAppIcon size={20} /> Continue on WhatsApp
            </a>
          )}
          {lead?.type === "brochure" && contact.brochureUrl && (
            <a href={contact.brochureUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost">Download brochure</a>
          )}
          <Link href="/" className="btn-ghost">Back to SRU Admissions</Link>
        </div>

        {lead && <p className="mt-8 text-xs text-muted">Reference: {lead.leadId}</p>}
      </div>
    </section>
  );
}
