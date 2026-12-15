"use client";
import { Reveal } from "@/components/ui/Reveal";
import { Photo } from "@/components/ui/Media";
import { EnquireButton } from "@/components/ui/Buttons";
import { images } from "@/config/assets";

const steps = [
  { t: "Share your academic details", d: "Tell us your qualification, percentage and the programme you are considering." },
  { t: "The university reviews", d: "Scholarship availability and eligibility follow university policies." },
  { t: "A counsellor guides you", d: "You hear back with the options that may apply, before you decide." },
];

export function Scholarships() {
  return (
    <section id="scholarships" aria-labelledby="sch-title" className="section-y relative overflow-hidden bg-ivory">
      <div aria-hidden="true" className="pointer-events-none absolute -left-32 top-10 h-[420px] w-[420px] rounded-full bg-gradient-to-br from-gold/25 to-transparent blur-3xl" />
      <div className="container-x relative grid items-center gap-9 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <Reveal>
          <div className="relative mx-auto aspect-[4/5] w-full max-w-[420px] lg:max-w-none">
            <div aria-hidden="true" className="absolute -right-3 bottom-0 h-[86%] w-[86%] rounded-[32px] bg-gradient-to-br from-gold/45 via-orange/20 to-transparent sm:-right-5" />
            <div className="relative h-full w-full overflow-hidden rounded-[32px] shadow-soft">
              <Photo image={images.scholarshipStudent} sizes="(min-width:1024px) 460px, 90vw" />
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.06}>
          <p className="eyebrow">REWARDING POTENTIAL</p>
          <h2 id="sch-title" className="h-section mt-3">
            Your Potential <span className="gradient-text">Deserves an Opportunity.</span>
          </h2>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-muted sm:text-lg">
            Explore merit-based scholarship opportunities and understand the financial support options available for your chosen program.
          </p>
          <ol className="mt-7 space-y-5">
            {steps.map((s, i) => (
              <li key={s.t} className="flex gap-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-orange/50 bg-white text-sm font-extrabold text-crimson">{i + 1}</span>
                <div>
                  <h3 className="font-bold">{s.t}</h3>
                  <p className="mt-0.5 text-[15px] leading-relaxed text-muted">{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-8">
            <EnquireButton intent="scholarship" section="scholarships" className="btn-primary w-full sm:w-auto">Check Scholarship Opportunities</EnquireButton>
          </div>
          <p className="mt-5 max-w-lg border-l-2 border-gold pl-4 text-[13px] leading-relaxed text-muted">
            Scholarship availability and eligibility are subject to university policies. No scholarship percentage or amount is promised on this page until confirmed by the university.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
