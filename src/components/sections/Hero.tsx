"use client";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { MapPin } from "lucide-react";
import { useAssets, useEnquiry } from "@/components/providers";
import { Photo, ArchLines } from "@/components/ui/Media";
import { university } from "@/config/university";

const ease = [0.22, 1, 0.36, 1] as const;

function Line({ children, delay, gradient = false }: { children: string; delay: number; gradient?: boolean }) {
  const reduce = useReducedMotion();
  return (
    <span className="block overflow-hidden pb-[0.12em] lg:whitespace-nowrap">
      <motion.span
        className={`block ${gradient ? "gradient-text" : ""}`}
        initial={reduce ? false : { y: "110%" }}
        animate={{ y: 0 }}
        transition={{ duration: 0.95, delay, ease }}
      >
        {children}
      </motion.span>
    </span>
  );
}

export function Hero() {
  const { hero, students } = useAssets();
  const { open } = useEnquiry();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["0%", "12%"]);
  const ringY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [0, -50]);
  const badgeY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [0, -26]);

  return (
    <section ref={ref} id="top" aria-labelledby="hero-title" className="relative overflow-hidden pt-[calc(68px+2.5rem)] sm:pt-[calc(68px+4rem)]">
      {/* soft brand glow */}
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 h-[640px] w-[640px] rounded-full bg-gradient-to-br from-gold/25 via-orange/10 to-transparent blur-3xl" />

      <div className="container-x relative grid items-center gap-12 pb-16 lg:grid-cols-[1.2fr_0.8fr] lg:gap-6 lg:pb-24">
        {/* LEFT */}
        <div>
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2.5 rounded-full border border-line bg-white px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-crimson"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
            Admissions {university.admissionYear}
          </motion.p>

          <h1 id="hero-title" className="h-display mt-6 text-[clamp(2.7rem,9.5vw,4.4rem)] lg:text-[clamp(3.2rem,4.9vw,4.7rem)]">
            <Line delay={0.15}>Your Ambition.</Line>
            <Line delay={0.3} gradient>Our Commitment.</Line>
          </h1>

          <motion.p
            initial={reduce ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.55, ease }}
            className="mt-7 max-w-xl text-[17px] leading-[1.7] text-muted sm:text-lg"
          >
            Discover an education designed around your ambitions, your abilities and your future at Shri Rawatpura Sarkar University.
          </motion.p>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7, ease }}
            className="mt-9 flex flex-col gap-3 sm:flex-row"
          >
            <a href="#programs" className="btn-primary">Explore Programs</a>
            <button type="button" className="btn-ghost" onClick={() => open({ intent: "counselling", section: "hero" })}>
              Talk to an Admission Counsellor
            </button>
          </motion.div>
          <motion.p
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.95 }}
            className="mt-4 text-sm font-medium text-muted"
          >
            Get guidance on courses, eligibility, fees and scholarships.
          </motion.p>
        </div>

        {/* RIGHT – architectural arch composition */}
        <div className="relative mx-auto w-full max-w-[470px] lg:max-w-none lg:pl-6">
          <div className="relative mx-auto aspect-[4/5] w-full max-w-[460px]">
            {/* emblem-inspired circular geometry */}
            <motion.div style={{ y: ringY }} aria-hidden="true" className="absolute -right-10 -top-8 h-[62%] w-[62%] rounded-full border border-orange/40" />
            <motion.div style={{ y: ringY }} aria-hidden="true" className="absolute -right-3 top-2 h-[46%] w-[46%] rounded-full border border-gold/60" />
            {/* offset outline arch for depth */}
            <div aria-hidden="true" className="absolute -left-4 top-6 h-full w-full rounded-t-[999px] border-[1.5px] border-orange/35" />

            <motion.div
              initial={reduce ? false : { clipPath: "inset(100% 0 0 0)" }}
              animate={{ clipPath: "inset(0% 0 0 0)" }}
              transition={{ duration: 1.3, delay: 0.25, ease }}
              className="relative h-full w-full overflow-hidden rounded-t-[999px] bg-gradient-to-b from-[#FFF1DC] via-ivory to-[#FFE3C4] shadow-lift"
            >
              {hero ? (
                <motion.div style={{ y: imgY }} className="absolute inset-0 -top-[6%] h-[112%]">
                  <Photo src={hero} alt="Shri Rawatpura Sarkar University campus building, Raipur" priority sizes="(min-width:1024px) 470px, 90vw" />
                </motion.div>
              ) : (
                <ArchLines className="absolute inset-0 h-full w-full" />
              )}
              {hero && <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/35 to-transparent" />}
            </motion.div>

            {students && (
              <motion.div
                style={{ y: badgeY }}
                className="absolute -left-6 bottom-20 hidden h-28 w-28 overflow-hidden rounded-full border-4 border-ivory shadow-soft sm:block"
              >
                <Photo src={students} alt="SRU students" sizes="112px" />
              </motion.div>
            )}

            <motion.div
              style={{ y: badgeY }}
              initial={reduce ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 1.1 }}
              className="absolute -bottom-5 right-2 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-soft sm:right-[-14px]"
            >
              <span className="grid h-10 w-10 place-items-center rounded-full bg-brand text-white"><MapPin size={18} aria-hidden="true" /></span>
              <span className="leading-tight">
                <span className="block text-[15px] font-extrabold">65-Acre Campus</span>
                <span className="block text-xs font-medium text-muted">{university.locationLabel}</span>
              </span>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
