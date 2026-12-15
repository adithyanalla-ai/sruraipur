"use client";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { Photo } from "@/components/ui/Media";
import { images } from "@/config/assets";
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
    <section id="process" aria-labelledby="process-title" className="section-y bg-ivory">
      <div className="container-x grid items-center gap-9 lg:grid-cols-[1fr_0.9fr] lg:gap-16">
        <div>
          <Reveal className="max-w-3xl">
            <p className="eyebrow">HOW IT WORKS</p>
            <h2 id="process-title" className="h-section mt-3">
              Your Journey to <span className="gradient-text">SRU Starts Here.</span>
            </h2>
          </Reveal>

          <ol className="relative mt-8">
            <div aria-hidden="true" className="absolute bottom-6 left-[21px] top-6 w-px bg-line" />
            <motion.div
              aria-hidden="true"
              initial={reduce ? false : { scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true, margin: "-120px" }}
              transition={{ duration: 1.4, ease: "easeInOut" }}
              className="absolute bottom-6 left-[21px] top-6 w-px origin-top bg-brand"
            />
            {processSteps.map((s, i) => {
              const on = i === active;
              return (
                <li key={s.title} className="relative">
                  <button
                    type="button"
                    onClick={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    aria-current={on ? "step" : undefined}
                    aria-expanded={on}
                    className="group grid w-full grid-cols-[44px_1fr] gap-4 py-3 text-left"
                  >
                    <span className={`relative z-10 grid h-11 w-11 place-items-center rounded-full border-2 text-base font-extrabold transition duration-300 ${on ? "border-transparent bg-brand text-white shadow-lift" : "border-line bg-white text-ink group-hover:border-orange"}`}>
                      {i + 1}
                    </span>
                    <span className="block pt-1.5">
                      <span className={`block text-lg font-bold tracking-tight transition-colors ${on ? "text-crimson" : ""}`}>{s.title}</span>
                      <span className="mt-1 block text-[15px] leading-relaxed text-muted">{s.body}</span>
                    </span>
                  </button>
                  {on && <div className="pb-2 pl-[60px]">{action(i)}</div>}
                </li>
              );
            })}
          </ol>

          <Reveal className="mt-6">
            <EnquireButton section="process">Start Your Admission Journey</EnquireButton>
          </Reveal>
        </div>

        <Reveal delay={0.06}>
          <figure className="relative overflow-hidden rounded-[32px] shadow-soft">
            <div className="relative aspect-[4/3] w-full">
              <Photo image={images.graduation} badge="top-left" sizes="(min-width:1024px) 520px, 92vw" />
              <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink/70 to-transparent" />
              <figcaption className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
                <p className="text-xl font-extrabold leading-tight tracking-tight text-white sm:text-2xl">Every Ambition Begins With a First Step.</p>
              </figcaption>
            </div>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}
