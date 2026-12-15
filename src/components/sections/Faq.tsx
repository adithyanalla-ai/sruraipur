"use client";
import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Plus } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { useEnquiry } from "@/components/providers";
import { faqs, type Faq } from "@/config/faqs";

function Item({ f, open, onToggle }: { f: Faq; open: boolean; onToggle: () => void }) {
  const id = useId();
  const reduce = useReducedMotion();
  const { open: openModal } = useEnquiry();
  return (
    <div className="border-b border-line">
      <h3>
        <button
          type="button"
          id={`${id}-btn`}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          onClick={onToggle}
          className="flex w-full items-center justify-between gap-6 py-6 text-left text-[17px] font-semibold tracking-tight transition-colors hover:text-crimson sm:text-lg"
        >
          {f.q}
          <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line transition duration-300 ${open ? "rotate-45 border-transparent bg-brand text-white" : ""}`}>
            <Plus size={18} aria-hidden="true" />
          </span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`${id}-panel`}
            role="region"
            aria-labelledby={`${id}-btn`}
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduce ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="pb-6 pr-12">
              <p className="leading-relaxed text-muted">{f.a}</p>
              {f.cta && (
                <button
                  type="button"
                  className="mt-4 text-sm font-semibold text-crimson underline underline-offset-4"
                  onClick={() => openModal({ intent: f.cta === "enquire" ? "enquiry" : f.cta, section: "faq" })}
                >
                  {f.cta === "scholarship" ? "Check scholarship opportunities" : f.cta === "counselling" ? "Schedule a counselling call" : "Get admission guidance"}
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function FaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  return (
    <section id="faq" aria-labelledby="faq-title" className="section-y bg-ivory">
      <div className="container-x grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <Reveal className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow">QUESTIONS, ANSWERED</p>
          <h2 id="faq-title" className="h-section mt-3">
            Frequently Asked <span className="gradient-text">Questions</span>
          </h2>
          <p className="mt-5 max-w-sm leading-relaxed text-muted">
            Can't find what you are looking for? Where we don't have confirmed details, we will say so and have a counsellor answer you directly.
          </p>
        </Reveal>
        <Reveal>
          <div className="border-t border-line">
            {faqs.map((f, i) => (
              <Item key={f.q} f={f} open={openIdx === i} onToggle={() => setOpenIdx(openIdx === i ? null : i)} />
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
