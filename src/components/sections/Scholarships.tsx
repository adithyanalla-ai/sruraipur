"use client";
import { ScholarshipForm } from "@/components/forms/ScholarshipForm";
import { Reveal } from "@/components/ui/Reveal";

const steps = [
  { t: "Share your academic details", d: "Tell us your qualification, percentage and the programme you are considering." },
  { t: "The university reviews", d: "Scholarship availability and eligibility follow university policies." },
  { t: "A counsellor guides you", d: "You hear back with the options that may apply, before you decide." },
];

export function Scholarships() {
  return (
    <section id="scholarships" data-no-float aria-labelledby="sch-title" className="section-y bg-white">
      <div className="container-x grid items-start gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <Reveal className="order-2 lg:order-1">
          <div className="relative overflow-hidden rounded-[28px] border border-line bg-ivory p-6 sm:p-9">
            <div aria-hidden="true" className="absolute -right-16 -top-16 h-44 w-44 rounded-full border border-gold/60" />
            <h3 className="text-xl font-bold">Scholarship eligibility enquiry</h3>
            <p className="mb-6 mt-1 text-sm text-muted">Takes about a minute.</p>
            <ScholarshipForm idPrefix="sch" />
          </div>
        </Reveal>

        <Reveal className="order-1 lg:order-2">
          <p className="eyebrow">REWARDING POTENTIAL</p>
          <h2 id="sch-title" className="h-section mt-3">
            Your Potential <span className="gradient-text">Deserves an Opportunity.</span>
          </h2>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-muted sm:text-lg">
            Explore merit-based scholarship opportunities and understand the financial support options available for your chosen program.
          </p>
          <ol className="mt-9 space-y-6">
            {steps.map((s, i) => (
              <li key={s.t} className="flex gap-5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-orange/50 text-sm font-extrabold text-crimson">{i + 1}</span>
                <div>
                  <h3 className="font-bold">{s.t}</h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-muted">{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-8 rounded-2xl border border-line bg-ivory p-4 text-[13px] leading-relaxed text-muted">
            Scholarship availability and eligibility are subject to university policies. No scholarship percentage or amount is promised on this page until confirmed by the university.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
