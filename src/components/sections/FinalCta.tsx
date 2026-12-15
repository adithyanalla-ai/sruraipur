"use client";
import Image from "next/image";
import { Reveal } from "@/components/ui/Reveal";
import { AdmissionsLabel } from "@/components/ui/AdmissionsLabel";
import { university } from "@/config/university";
import { EnquireButton, WhatsAppButton } from "@/components/ui/Buttons";
import { images } from "@/config/assets";

export function FinalCta() {
  return (
    <section id="start" data-no-float aria-labelledby="final-title" className="px-3 pb-4 pt-2 sm:px-5 sm:pb-5">
      <div className="relative isolate mx-auto max-w-[1360px] overflow-hidden rounded-[28px] bg-crimson text-white sm:rounded-[40px]">
        <Image
          src={images.cta.src}
          alt=""
          fill
          sizes="(min-width:1360px) 1360px, 100vw"
          style={{ objectPosition: images.cta.position }}
          className="-z-10 object-cover"
        />
        {/* Brand-red scrim keeps white text readable over the bright orange part of the artwork */}
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[#C92026]/60 sm:bg-gradient-to-r sm:from-[#B01B21]/80 sm:via-[#C92026]/45 sm:to-transparent" />

        <Reveal className="relative px-6 py-14 text-center sm:px-14 sm:py-20 sm:text-left lg:px-20 lg:py-24">
          <div className="mx-auto max-w-[34rem] sm:mx-0">
            <AdmissionsLabel year={university.admissionYear} light />
            <h2 id="final-title" className="h-display mt-4 text-[clamp(2rem,5vw,3.5rem)] leading-[1.06]">Your Future Is Worth Exploring.</h2>
            <p className="mt-5 text-base leading-relaxed text-white/95 sm:text-lg">
              Take the first step towards discovering the right course, the right opportunities and the right academic path.
            </p>
            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
              <EnquireButton section="final-cta" className="btn-light w-full sm:w-auto">Enquire Now</EnquireButton>
              <WhatsAppButton section="final-cta" className="btn-outline-light w-full sm:w-auto">Talk to Us on WhatsApp</WhatsAppButton>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
