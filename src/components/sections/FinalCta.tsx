"use client";
import { Reveal } from "@/components/ui/Reveal";
import { EnquireButton, WhatsAppButton } from "@/components/ui/Buttons";

/** Abstract arch/colonnade silhouette (generic architectural motif, not a depiction of a specific building). */
function Silhouette() {
  return (
    <svg viewBox="0 0 1200 200" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-0 h-40 w-full text-white/[0.13] sm:h-52" fill="currentColor" aria-hidden="true">
      <path d="M0 200V150h90v-20h40v20h60V110a60 60 0 0 1 120 0v40h60v-20h40v20h40V90a100 100 0 0 1 200 0v60h40v-20h40v20h60V110a60 60 0 0 1 120 0v40h60v-20h40v20h90V200Z" />
      <circle cx="600" cy="48" r="26" />
    </svg>
  );
}

export function FinalCta() {
  return (
    <section id="start" data-no-float aria-labelledby="final-title" className="px-3 pb-3 sm:px-5 sm:pb-5">
      <div className="relative isolate mx-auto max-w-[1360px] overflow-hidden rounded-[32px] bg-brand px-6 pb-40 pt-20 text-center text-white [background-size:180%_180%] animate-drift sm:rounded-[44px] sm:px-12 sm:pb-52 sm:pt-28">
        <div aria-hidden="true" className="absolute -left-24 -top-24 h-72 w-72 rounded-full border border-white/20" />
        <div aria-hidden="true" className="absolute -right-16 top-10 h-48 w-48 rounded-full border border-white/20" />
        <Silhouette />
        <Reveal className="relative">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white/80">Admissions 2027</p>
          <h2 id="final-title" className="h-display mx-auto mt-5 max-w-3xl text-[clamp(2.3rem,6vw,4.4rem)]">Your Future Is Worth Exploring.</h2>
          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-white/90 sm:text-lg">
            Take the first step towards discovering the right course, the right opportunities and the right academic path.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <EnquireButton section="final-cta" className="btn-light">Enquire Now</EnquireButton>
            <WhatsAppButton section="final-cta" className="btn-outline-light">Talk to Us on WhatsApp</WhatsAppButton>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
