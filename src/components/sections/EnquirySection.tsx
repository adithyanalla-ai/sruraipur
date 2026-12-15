"use client";
import { CheckCircle2 } from "lucide-react";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { Reveal } from "@/components/ui/Reveal";
import { WhatsAppButton } from "@/components/ui/Buttons";
import { marketing } from "@/config/marketing";
import { contact } from "@/config/contact";
import { EnquireButton } from "@/components/ui/Buttons";
import { track } from "@/lib/tracking";
import { EVENTS } from "@/config/analytics";

export function EnquirySection() {
  return (
    <section id="enquire" data-no-float aria-labelledby="enquire-title" className="relative bg-ivory py-16 sm:py-24">
      <div className="container-x grid items-start gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <Reveal className="lg:sticky lg:top-28">
          <p className="eyebrow">Free admission guidance</p>
          <h2 id="enquire-title" className="h-section mt-3">
            Not Sure Which <span className="gradient-text">Course</span> to Choose?
          </h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-muted sm:text-lg">
            Let our admission counsellors help you find the right academic path.
          </p>
          <ul className="mt-8 space-y-3">
            {marketing.formAssurances.map((a) => (
              <li key={a} className="flex items-center gap-3 text-[15px] font-medium">
                <CheckCircle2 size={20} className="shrink-0 text-orange" aria-hidden="true" />
                {a}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <WhatsAppButton section="enquiry-section">Prefer WhatsApp?</WhatsAppButton>
            <EnquireButton intent="brochure" section="enquiry-section" className="btn-ghost">Request Brochure</EnquireButton>
            {contact.brochureUrl && (
              <a
                href={contact.brochureUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost"
                onClick={() => track(EVENTS.brochureRequest, { section: "enquiry-section", intent: "direct-download" })}
              >
                Download Brochure
              </a>
            )}
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="relative overflow-hidden rounded-[28px] border border-line bg-white p-6 shadow-soft sm:p-9">
            <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 animate-drift bg-gradient-to-r from-orange via-crimson to-gold [background-size:200%_100%]" />
            <EnquiryForm idPrefix="main" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
