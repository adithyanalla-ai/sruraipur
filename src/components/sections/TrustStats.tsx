"use client";
import { useEffect, useRef, useState } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";
import { trustStats, statsSourceNote } from "@/config/university";

/** One-time count-up. The final value is always rendered (invisibly) to reserve its width, so nothing shifts or overlaps. */
function Counter({ to, suffix, label }: { to: number; suffix: string; label: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduce = useReducedMotion();
  const [n, setN] = useState(to); // SSR + no-JS + reduced motion show the real figure

  useEffect(() => {
    if (reduce) return;
    setN(0);
  }, [reduce]);

  useEffect(() => {
    if (!inView || reduce) return;
    const c = animate(0, to, { duration: 1.6, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [inView, to, reduce]);

  const final = to.toLocaleString("en-IN");
  return (
    <span ref={ref} className="block">
      <span className="sr-only">{`${final}${suffix} ${label}`}</span>
      <span aria-hidden="true" className="relative inline-block whitespace-nowrap text-[clamp(1.75rem,7.4vw,2.5rem)] font-extrabold leading-none tracking-tight tabular-nums md:text-[clamp(2rem,4.4vw,2.75rem)] lg:text-[clamp(1.6rem,2.7vw,2.75rem)]">
        <span className="invisible">{final}{suffix && <span>{suffix}</span>}</span>
        <span className="absolute inset-0 text-left">
          {n.toLocaleString("en-IN")}
          {suffix && <span className="gradient-text">{suffix}</span>}
        </span>
      </span>
    </span>
  );
}

export function TrustStats() {
  return (
    <section aria-label="SRU at a glance" className="border-y border-line bg-white">
      <div className="container-x py-10 sm:py-12 lg:py-14">
        <dl className="grid grid-cols-2 gap-x-5 gap-y-9 md:grid-cols-6 md:gap-y-10 lg:grid-cols-5 lg:gap-0">
          {trustStats.map((s, i) => (
            <div
              key={s.label}
              className={`flex min-w-0 flex-col-reverse items-center justify-end gap-2.5 text-center lg:col-span-1 lg:px-5 ${
                i < 3 ? "md:col-span-2" : "md:col-span-3"
              } ${i === 4 ? "col-span-2" : ""} ${i > 0 ? "lg:border-l lg:border-line" : ""}`}
            >
              <dt className="max-w-[12rem] text-balance text-[12px] font-semibold uppercase leading-snug tracking-[0.08em] text-muted sm:text-[12.5px]">{s.label}</dt>
              <dd className="m-0"><Counter to={s.value} suffix={s.suffix} label={s.label} /></dd>
            </div>
          ))}
        </dl>
        <p className="mt-8 text-center text-[11px] leading-relaxed text-muted/90">{statsSourceNote}</p>
      </div>
    </section>
  );
}
