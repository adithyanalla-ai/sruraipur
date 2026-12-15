"use client";
import { Check } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { EnquireButton, WhatsAppButton } from "@/components/ui/Buttons";
import { parentPoints } from "@/config/marketing";
import { recognitions } from "@/config/recognition";

export function Parents() {
  return (
    <section id="parents" aria-labelledby="parents-title" className="section-y bg-ivory">
      <div className="container-x">
        <div className="overflow-hidden rounded-[36px] border border-line bg-white">
          <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
            <Reveal className="relative bg-gradient-to-br from-[#FFF3E2] via-white to-white p-8 sm:p-12 lg:p-14">
              <div aria-hidden="true" className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full border border-orange/30" />
              <p className="eyebrow relative">FOR STUDENTS. FOR FAMILIES.</p>
              <h2 id="parents-title" className="h-section relative mt-3">
                A Big Decision.
                <span className="gradient-text block">Made With Confidence.</span>
              </h2>
              <p className="relative mt-5 max-w-md leading-relaxed text-muted">
                Choosing a university is a family decision. Speak directly with an admission counsellor and ask anything, from fees to facilities.
              </p>
              <div className="relative mt-8 flex flex-col gap-3 sm:flex-row">
                <EnquireButton intent="counselling" section="parents">Schedule a Counselling Call</EnquireButton>
                <WhatsAppButton section="parents">WhatsApp us</WhatsAppButton>
              </div>
            </Reveal>

            <ul className="grid divide-y divide-line sm:grid-cols-2 sm:divide-y-0">
              {parentPoints.map((p, i) => (
                <Reveal as="li" key={p.title} delay={(i % 2) * 0.06}>
                  <div className={`h-full p-7 sm:p-8 ${i >= 2 ? "sm:border-t sm:border-line" : ""} ${i % 2 === 1 ? "sm:border-l sm:border-line" : ""} ${i === parentPoints.length - 1 && parentPoints.length % 2 === 1 ? "sm:col-span-2" : ""}`}>
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-orange/10 text-orange"><Check size={16} aria-hidden="true" /></span>
                    <h3 className="mt-4 text-lg font-bold tracking-tight">{p.title}</h3>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{p.body}</p>
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>

        {recognitions.length > 0 && (
          <Reveal className="mt-8">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Recognition and approvals, programme-wise</h3>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {recognitions.map((r) => (
                <li key={r.name} className="rounded-2xl border border-line bg-white p-5">
                  <p className="font-bold">{r.name}</p>
                  <p className="mt-1 text-sm text-muted">Applies to: {r.scope}</p>
                  {r.note && <p className="mt-1 text-xs text-muted">{r.note}</p>}
                </li>
              ))}
            </ul>
          </Reveal>
        )}
      </div>
    </section>
  );
}
