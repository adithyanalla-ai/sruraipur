"use client";
import { Check } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { Photo } from "@/components/ui/Media";
import { EnquireButton, WhatsAppButton } from "@/components/ui/Buttons";
import { images } from "@/config/assets";
import { parentPoints } from "@/config/marketing";
import { recognitions } from "@/config/recognition";

const recognitionNote = parentPoints.find((p) => p.title === "University recognition");
const gridPoints = parentPoints.filter((p) => p !== recognitionNote);

export function Parents() {
  return (
    <section id="parents" aria-labelledby="parents-title" className="section-y bg-white">
      <div className="container-x">
        <div className="grid items-center gap-9 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16">
          <Reveal>
            <div className="relative">
              <div aria-hidden="true" className="absolute -bottom-4 -left-3 h-[88%] w-[88%] rounded-[32px] border-2 border-gold/60 sm:-bottom-5 sm:-left-5" />
              <div className="relative aspect-[3/2] overflow-hidden rounded-[32px] shadow-soft">
                <Photo image={images.parentConfidence} sizes="(min-width:1024px) 600px, 92vw" />
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.06}>
            <p className="eyebrow">FOR STUDENTS. FOR FAMILIES.</p>
            <h2 id="parents-title" className="h-section mt-3">
              A Big Decision.
              <span className="gradient-text block">Made With Confidence.</span>
            </h2>
            <p className="mt-4 max-w-md leading-relaxed text-muted">
              Choosing a university is a family decision. Speak directly with an admission counsellor and ask anything, from fees to facilities.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <EnquireButton intent="parent" section="parents">Speak With an Admission Counsellor</EnquireButton>
              <WhatsAppButton section="parents">WhatsApp us</WhatsAppButton>
            </div>
          </Reveal>
        </div>

        <ul className="mt-10 grid gap-x-10 border-t border-line sm:grid-cols-2 lg:mt-14 lg:grid-cols-3">
          {gridPoints.map((p, i) => (
            <Reveal as="li" key={p.title} delay={(i % 3) * 0.05} className="border-b border-line py-5">
              <div className="flex gap-3.5">
                <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-orange/10 text-orange"><Check size={15} aria-hidden="true" /></span>
                <div>
                  <h3 className="text-[16px] font-bold leading-snug tracking-tight">{p.title}</h3>
                  <p className="mt-1 text-[14px] leading-relaxed text-muted">{p.body}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </ul>

        {recognitionNote && (
          <Reveal className="mt-6">
            <p className="rounded-[16px] border border-line bg-ivory p-5 text-[14.5px] leading-relaxed text-muted">
              <strong className="font-bold text-ink">{recognitionNote.title}. </strong>
              {recognitionNote.body}
            </p>
          </Reveal>
        )}

        {recognitions.length > 0 && (
          <Reveal className="mt-8">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Recognition and approvals, programme-wise</h3>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {recognitions.map((r) => (
                <li key={r.name} className="rounded-[16px] border border-line bg-ivory p-5">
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
