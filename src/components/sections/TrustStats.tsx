"use client";
import { useEffect, useRef, useState } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";
import { trustStats, statsSourceNote } from "@/config/university";

function Counter({ to, suffix, label }: { to: number; suffix: string; label: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduce = useReducedMotion();
  const [n, setN] = useState(to); // SSR + no-JS show the real figure

  useEffect(() => {
    if (reduce) return;
    setN(0);
  }, [reduce]);

  useEffect(() => {
    if (!inView || reduce) return;
    const c = animate(0, to, { duration: 1.9, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [inView, to, reduce]);

  return (
    <span ref={ref} className="block">
      <span className="sr-only">{`${to.toLocaleString("en-IN")}${suffix} ${label}`}</span>
      <span aria-hidden="true" className="block text-[2.4rem] font-extrabold leading-none tracking-tight tabular-nums sm:text-5xl lg:text-[3.4rem]">
        {n.toLocaleString("en-IN")}
        <span className="gradient-text">{suffix}</span>
      </span>
    </span>
  );
}

export function TrustStats() {
  return (
    <section aria-label="SRU at a glance" className="border-y border-line bg-white">
      <div className="container-x py-12 sm:py-16">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-5 md:gap-0 md:divide-x md:divide-line">
          {trustStats.map((s, i) => (
            <div key={s.label} className={`flex flex-col-reverse md:px-6 ${i === 0 ? "md:pl-0" : ""} ${i === trustStats.length - 1 ? "col-span-2 md:col-span-1" : ""}`}>
              <dt className="mt-3 text-[13px] font-semibold uppercase tracking-[0.08em] text-muted">{s.label}</dt>
              <dd className="m-0"><Counter to={s.value} suffix={s.suffix} label={s.label} /></dd>
            </div>
          ))}
        </dl>
        <p className="mt-8 text-[11px] text-muted/80">{statsSourceNote}</p>
      </div>
    </section>
  );
}
