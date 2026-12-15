"use client";
import { SectionHead, Reveal } from "@/components/ui/Reveal";
import { Photo } from "@/components/ui/Media";
import { images } from "@/config/assets";
import { advantages } from "@/config/marketing";

/** Editorial composition: one anchoring portrait, two supporting scenes and a compact list of advantages (no repeated card grid). */
export function Advantage() {
  return (
    <section id="about" aria-labelledby="advantage-title" className="section-y overflow-hidden bg-ivory">
      <div className="container-x grid gap-x-12 gap-y-8 lg:grid-cols-12 lg:gap-y-10">
        <div className="lg:col-span-7 lg:col-start-6">
          <SectionHead
            id="advantage-title"
            label="THE SRU ADVANTAGE"
            lines={["More Than a Degree.", <span key="2" className="gradient-text">A Foundation for Your Future.</span>]}
            sub="Practical learning, career preparation, academic mentorship and personal development, built around the student."
          />
        </div>

        {/* Anchor portrait: its lower edge dissolves into the ivory background */}
        <Reveal className="lg:col-span-5 lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <div className="relative mx-auto aspect-[4/5] w-full max-w-[440px] lg:max-w-none">
            <div aria-hidden="true" className="absolute -left-3 top-8 h-[88%] w-[88%] rounded-[32px] bg-gradient-to-br from-gold/35 to-orange/10 sm:-left-5" />
            <div className="relative h-full w-full overflow-hidden rounded-[32px] [mask-image:linear-gradient(to_bottom,#000_72%,transparent_100%)]">
              <Photo image={images.studentAspiration} badge="top-left" sizes="(min-width:1024px) 440px, 90vw" />
            </div>
            <p className="absolute bottom-2 left-4 right-4 text-center text-lg font-bold leading-snug tracking-tight sm:text-xl lg:text-left">
              Built around <span className="gradient-text">the student.</span>
            </p>
          </div>
        </Reveal>

        <Reveal className="grid grid-cols-2 items-start gap-3 sm:gap-5 lg:col-span-7 lg:col-start-6" delay={0.05}>
          <figure>
            <div className="relative aspect-[4/3] overflow-hidden rounded-[24px]">
              <Photo image={images.careerMentorship} badge="top-left" sizes="(min-width:1024px) 330px, 46vw" />
            </div>
            <figcaption className="mt-2.5 text-[13px] font-semibold text-ink sm:text-sm">Career preparation &amp; mentorship</figcaption>
          </figure>
          <figure className="mt-8 sm:mt-12">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[24px]">
              <Photo image={images.innovation} badge="top-left" sizes="(min-width:1024px) 330px, 46vw" />
            </div>
            <figcaption className="mt-2.5 text-[13px] font-semibold text-ink sm:text-sm">Innovation &amp; practical learning</figcaption>
          </figure>
        </Reveal>

        <ol className="grid gap-x-8 border-t border-line sm:grid-cols-2 lg:col-span-12 lg:mt-2 lg:grid-cols-4">
          {advantages.map((a, i) => (
            <Reveal as="li" key={a.id} delay={(i % 2) * 0.05} className="border-b border-line py-5">
              <div className="grid grid-cols-[2.25rem_1fr] gap-2">
                <span className="pt-0.5 text-[13px] font-bold tabular-nums tracking-[0.14em] text-orange">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="text-[16px] font-bold leading-snug tracking-tight sm:text-[17px]">{a.title}</h3>
                  <p className="mt-1 text-[14px] leading-relaxed text-muted">{a.body}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
