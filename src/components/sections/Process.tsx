"use client";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { EnquireButton } from "@/components/ui/Buttons";
import { useEnquiry } from "@/components/providers";
import { processSteps } from "@/config/marketing";
import { contact } from "@/config/contact";
import { track } from "@/lib/tracking";
import { EVENTS } from "@/config/analytics";

export function Process() {
  const [active, setActive] = useState(0);
  const { open } = useEnquiry();
  const reduce = useReducedMotion();

  const action = (i: number) => {
    switch (i) {
      case 0:
        return <a href="#programs" className="btn-ghost !min-h-[44px] !text-[14px]">Browse programs <ArrowRight size={16} aria-hidden="true" /></a>;
      case 1:
        return <button className="btn-ghost !min-h-[44px] !text-[14px]" onClick={() => open({ intent: "counselling", section: "process" })}>Talk to a counsellor <ArrowRight size={16} aria-hidden="true" /></button>;
      case 2:
        return contact.applicationUrl ? (
          <a href={contact.applicationUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost !min-h-[44px] !text-[14px]" onClick={() => track(EVENTS.applicationClick, { section: "process" })}>
            Open official application <ArrowRight size={16} aria-hidden="true" />
          </a>
        ) : (
          <button className="btn-ghost !min-h-[44px] !text-[14px]" onClick={() => open({ section: "process" })}>Ask how to apply <ArrowRight size={16} aria-hidden="true" /></button>
        );
      default:
        return <button className="btn-ghost !min-h-[44px] !text-[14px]" onClick={() => open({ section: "process" })}>Ask about admission formalities <ArrowRight size={16} aria-hidden="true" /></button>;
    }
  };

  return (
    <section id="process" aria-labelledby="process-title" className="section-y bg-white">
      <div className="container-x">
        <Reveal className="max-w-3xl">
          <p className="eyebrow">HOW IT WORKS</p>
          <h2 id="process-title" className="h-section mt-3">
            Your Journey to <span className="gradient-text">SRU Starts Here.</span>
          </h2>
        </Reveal>

        <div className="relative mt-16">
          {/* line: horizontal on desktop, vertical on mobile */}
          <div aria-hidden="true" className="absolute left-[27px] top-0 h-full w-px bg-line lg:left-0 lg:right-0 lg:top-[27px] lg:h-px lg:w-full" />
          <motion.div
            aria-hidden="true"
            initial={reduce ? false : { scaleY: 0, scaleX: 1 }}
            whileInView={{ scaleY: 1, scaleX: 1 }}
            viewport={{ once: true, margin: "-120px" }}
            transition={{ duration: 1.4, ease: "easeInOut" }}
            className="absolute left-[27px] top-0 h-full w-px origin-top bg-brand lg:hidden"
          />
          <motion.div
            aria-hidden="true"
            initial={reduce ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, margin: "-120px" }}
            transition={{ duration: 1.6, ease: "easeInOut" }}
            className="absolute left-0 right-0 top-[27px] hidden h-px origin-left bg-brand lg:block"
          />

          <ol className="relative grid gap-8 lg:grid-cols-4 lg:gap-6">
            {processSteps.map((s, i) => {
              const on = i === active;
              return (
                <li key={s.title}>
                  <button
                    type="button"
                    onClick={() => setActive(i)}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    aria-current={on ? "step" : undefined}
                    className="group grid w-full grid-cols-[56px_1fr] gap-5 text-left lg:block"
                  >
                    <span className={`grid h-14 w-14 place-items-center rounded-full border-2 text-lg font-extrabold transition duration-300 ${on ? "border-transparent bg-brand text-white shadow-lift" : "border-line bg-white text-ink group-hover:border-orange"}`}>
                      {i + 1}
                    </span>
                    <span className="block lg:mt-6">
                      <span className={`block text-xl font-bold tracking-tight transition-colors ${on ? "text-crimson" : ""}`}>{s.title}</span>
                      <span className="mt-1.5 block text-[15px] leading-relaxed text-muted">{s.body}</span>
                    </span>
                  </button>
                  {on && <div className="mt-4 pl-[76px] lg:mt-5 lg:pl-0">{action(i)}</div>}
                </li>
              );
            })}
          </ol>
        </div>

        <Reveal className="mt-14">
          <EnquireButton section="process">Start Your Admission Journey</EnquireButton>
        </Reveal>
      </div>
    </section>
  );
}
