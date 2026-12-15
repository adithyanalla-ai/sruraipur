"use client";
import { SectionHead, Reveal } from "@/components/ui/Reveal";
import { Photo } from "@/components/ui/Media";
import { useAssets } from "@/components/providers";
import { innovationItems } from "@/config/marketing";

export function Innovation() {
  const { innovation, gallery } = useAssets();
  const photo = innovation ?? gallery.labs;

  return (
    <section id="innovation" aria-labelledby="innov-title" className="section-y bg-white">
      <div className="container-x grid gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHead
            id="innov-title"
            label="BUILD WHAT COMES NEXT"
            lines={["Big Ideas", <span key="2" className="gradient-text">Begin Here.</span>]}
            sub="Learning that goes beyond textbooks and examinations, with the mentorship and space to build something of your own."
          />
          {photo && (
            <Reveal className="mt-10">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[28px]">
                <Photo src={photo} alt="Students working on a project at SRU" sizes="(min-width:1024px) 40vw, 100vw" />
              </div>
            </Reveal>
          )}
        </div>

        <ol className="divide-y divide-line border-y border-line">
          {innovationItems.map((it, i) => (
            <Reveal as="li" key={it.title} delay={i * 0.04}>
              <div className="group grid grid-cols-[3rem_1fr] gap-4 py-6 transition-colors hover:bg-ivory sm:grid-cols-[4rem_1fr] sm:py-7">
                <span className="pl-1 text-sm font-bold tabular-nums tracking-[0.2em] text-orange">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="text-xl font-bold tracking-tight transition-transform duration-300 group-hover:translate-x-1 sm:text-2xl">{it.title}</h3>
                  <p className="mt-1.5 max-w-lg text-[15px] leading-relaxed text-muted">{it.body}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
