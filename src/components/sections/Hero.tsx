"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { MapPin } from "lucide-react";
import { useEnquiry } from "@/components/providers";
import { Photo } from "@/components/ui/Media";
import { images } from "@/config/assets";
import { university } from "@/config/university";

const ease = [0.22, 1, 0.36, 1] as const;

function Line({ children, delay, gradient = false }: { children: string; delay: number; gradient?: boolean }) {
  const reduce = useReducedMotion();
  return (
    <span className="block overflow-hidden pb-[0.1em]">
      <motion.span
        className={`block ${gradient ? "gradient-text" : ""}`}
        initial={reduce ? false : { y: "105%" }}
        animate={{ y: 0 }}
        transition={{ duration: 0.9, delay, ease }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/** Gentle parallax only where it is comfortable: wide screens with a mouse. */
function useParallaxEnabled() {
  const reduce = useReducedMotion();
  const [on, setOn] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px) and (hover: hover) and (pointer: fine)");
    const set = () => setOn(mq.matches && !reduce);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, [reduce]);
  return on;
}

export function Hero() {
  const { open } = useEnquiry();
  const reduce = useReducedMotion();
  const parallax = useParallaxEnabled();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], parallax ? ["0%", "9%"] : ["0%", "0%"]);

  return (
    <section ref={ref} id="top" aria-labelledby="hero-title" className="relative overflow-hidden pt-[calc(var(--header-h)+1.5rem)] sm:pt-[calc(var(--header-h)+2.5rem)] lg:pt-[calc(var(--header-h)+3rem)]">
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 h-[560px] w-[560px] rounded-full bg-gradient-to-br from-gold/20 via-orange/10 to-transparent blur-3xl" />

      <div className="container-x relative grid items-center gap-9 pb-12 sm:gap-12 sm:pb-16 lg:grid-cols-[54fr_46fr] lg:gap-12 lg:pb-20">
        {/* LEFT: editorial copy */}
        <div className="min-w-0 [container-type:inline-size]">
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2.5 rounded-full border border-line bg-white px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-crimson"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
            Admissions {university.admissionYear}
          </motion.p>

          <h1
            id="hero-title"
            className="h-display mt-5 text-[clamp(2.125rem,10.8cqw,2.625rem)] leading-[1.05] md:text-[clamp(2.625rem,7.4cqw,3.375rem)] lg:mt-6 lg:text-[clamp(3.25rem,10.4cqw,4.5rem)]"
          >
            <Line delay={0.1}>Your Ambition.</Line>
            <Line delay={0.25} gradient>Our Commitment.</Line>
          </h1>

          <motion.p
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.45, ease }}
            className="mt-5 max-w-xl text-base leading-[1.7] text-muted sm:mt-6 sm:text-lg"
          >
            Discover an education designed around your ambitions, your abilities and your future at Shri Rawatpura Sarkar University.
          </motion.p>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.58, ease }}
            className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row"
          >
            <a href="#programs" className="btn-primary">Explore Programs</a>
            <button type="button" className="btn-ghost" onClick={() => open({ intent: "counselling", section: "hero" })}>
              Talk to an Admission Counsellor
            </button>
          </motion.div>
          <motion.p
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.8 }}
            className="mt-4 text-sm font-medium text-muted"
          >
            Get guidance on courses, eligibility, fees and scholarships.
          </motion.p>
        </div>

        {/* RIGHT: one architectural frame holding the campus photograph */}
        <div className="relative mx-auto w-full max-w-[560px] min-w-0 lg:max-w-none">
          <motion.div
            initial={reduce ? false : { clipPath: "inset(12% 8% 0% 8% round 200px 200px 24px 24px)", opacity: 0.4 }}
            animate={{ clipPath: "inset(0% 0% 0% 0% round 200px 200px 24px 24px)", opacity: 1 }}
            transition={{ duration: 1.1, delay: 0.15, ease }}
            className="rounded-t-[110px] rounded-b-[24px] bg-brand p-[3px] shadow-lift sm:rounded-t-[200px]"
          >
            <div className="relative aspect-[6/5] w-full overflow-hidden rounded-t-[107px] rounded-b-[21px] bg-[#FFF1DC] sm:aspect-square sm:rounded-t-[197px] lg:aspect-[1/1.02]">
              <motion.div style={{ y: imgY }} className="absolute inset-x-0 -top-[5%] h-[110%]">
                <Photo image={images.hero} priority badge={false} sizes="(min-width:1024px) 46vw, (min-width:640px) 560px, 92vw" />
              </motion.div>
              <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-white/95 py-1.5 pl-2.5 pr-3.5 text-[12px] font-semibold text-ink shadow-soft sm:bottom-4 sm:left-4">
                <MapPin size={14} className="text-crimson" aria-hidden="true" />
                {university.locationLabel}
              </div>
              <span className="pointer-events-none absolute bottom-3.5 right-3 rounded-full bg-ink/55 px-2.5 py-1 text-[10px] font-semibold uppercase leading-none tracking-[0.08em] text-white/95 backdrop-blur-sm sm:bottom-4 sm:right-4">
                Illustrative image
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
