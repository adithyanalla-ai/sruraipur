"use client";
import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

/** Scroll-triggered fade/translate. Collapses to a plain element for reduced-motion users. */
export function Reveal({
  children,
  delay = 0,
  y = 28,
  className = "",
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "li" | "section" | "header" | "p";
}) {
  const reduce = useReducedMotion();
  const M = motion[as] as typeof motion.div;
  if (reduce) return <M className={className}>{children}</M>;
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-70px" }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </M>
  );
}

/** Heading block used across sections: eyebrow label + headline lines + optional supporting text. */
export function SectionHead({
  label,
  lines,
  sub,
  align = "left",
  id,
}: {
  label?: string;
  lines: (string | ReactNode)[];
  sub?: string;
  align?: "left" | "center";
  id?: string;
}) {
  return (
    <Reveal className={align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      {label && <p className="eyebrow">{label}</p>}
      <h2 id={id} className="h-section mt-3">
        {lines.map((l, i) => (
          <span key={i} className="block">{l}</span>
        ))}
      </h2>
      {sub && <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">{sub}</p>}
    </Reveal>
  );
}
