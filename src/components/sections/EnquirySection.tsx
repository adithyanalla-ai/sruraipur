"use client";
import { CheckCircle2 } from "lucide-react";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { Reveal } from "@/components/ui/Reveal";
import { Photo } from "@/components/ui/Media";
import { WhatsAppButton, EnquireButton } from "@/components/ui/Buttons";
import { images } from "@/config/assets";
import { marketing } from "@/config/marketing";
import { contact } from "@/config/contact";
import { track } from "@/lib/tracking";
import { EVENTS } from "@/config/analytics";

export function EnquirySection() {
  return (
    <section id="enquire" data-no-float aria-labelledby="enquire-title" className="relative bg-ivory py-12 sm:py-16 lg:py-24">
      <div className="container-x grid items-start gap-9 lg:grid-cols-[0.92fr_1.08fr] lg:gap-14">
        <Reveal className="lg:sticky lg:top-[calc(var(--header-h)+1.5rem)]">
          <p className="eyebrow">Free admission guidance</p>
          <h2 id="enquire-title" className="h-section mt-3">
            Not Sure Which <span className="gradient-text">Course</span> to Choose?
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-muted sm:text-lg">
            Let our admission counsellors help you find the right academic path.
          </p>
          <ul className="mt-6 space-y-2.5">
            {marketing.formAssurances.map((a) => (
              <li key={a} className="flex items-center gap-3 text-[15px] font-medium">
                <CheckCircle2 size={20} className="shrink-0 text-orange" aria-hidden="true" />
                {a}
              </li>
            ))}
          </ul>

          <div className="relative mt-7 aspect-[16/10] w-full overflow-hidden rounded-[28px] border border-line bg-[#FFF1DC] shadow-soft">
            <Photo image={images.admissionCounselling} sizes="(min-width:1024px) 480px, 92vw" />
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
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

        <Reveal delay={0.08}>
          <div id="enquiry-form" className="anchor-offset relative overflow-hidden rounded-[28px] border border-line bg-white p-5 shadow-soft sm:p-8 lg:p-9">
            <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-orange via-crimson to-gold" />
            <h3 className="text-xl font-bold tracking-tight sm:text-2xl">Request admission guidance</h3>
            <p className="mb-6 mt-1 text-sm text-muted">Takes about a minute. Fields marked <span className="font-semibold text-crimson">*</span> are required.</p>
            <EnquiryForm idPrefix="main" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
