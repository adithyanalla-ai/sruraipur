"use client";
import { useEffect, useState } from "react";
import { X, Maximize2 } from "lucide-react";
import { SectionHead, Reveal } from "@/components/ui/Reveal";
import { Photo } from "@/components/ui/Media";
import { EnquireButton } from "@/components/ui/Buttons";
import { useAssets } from "@/components/providers";
import { gallerySlots, campusTourVideo } from "@/config/marketing";

function Lightbox({ src, label, onClose }: { src: string; label: string; onClose: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", k);
      document.body.style.overflow = prev;
    };
  }, [onClose]);
  return (
    <div role="dialog" aria-modal="true" aria-label={label} className="fixed inset-0 z-[90] grid place-items-center bg-ink/90 p-4" onClick={onClose}>
      <button aria-label="Close image" onClick={onClose} className="absolute right-4 top-4 grid h-12 w-12 place-items-center rounded-full bg-white text-ink">
        <X />
      </button>
      <div className="relative h-[80dvh] w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
        <Photo src={src} alt={label} sizes="100vw" className="!object-contain" />
      </div>
      <p className="absolute bottom-6 text-sm font-semibold text-white">{label}</p>
    </div>
  );
}

export function Campus() {
  const { gallery } = useAssets();
  const [lb, setLb] = useState<{ src: string; label: string } | null>(null);
  const slots = gallerySlots.filter((s) => s.confirmed || gallery[s.key]);
  const isVideoFile = /\.(mp4|webm)$/i.test(campusTourVideo.url);

  return (
    <section id="campus" aria-labelledby="campus-title" className="section-y bg-ivory">
      <div className="container-x">
        <SectionHead
          id="campus-title"
          label="BEYOND THE CLASSROOM"
          lines={["Learn. Explore.", <span key="2" className="gradient-text">Belong.</span>]}
          sub="A 65-acre residential campus in Raipur, built for focused study, practical learning and a full student life."
        />

        {campusTourVideo.url && (
          <Reveal className="mt-12">
            <div className="relative aspect-video overflow-hidden rounded-[28px] bg-ink shadow-soft">
              {isVideoFile ? (
                <video controls preload="none" poster={campusTourVideo.poster || undefined} className="h-full w-full object-cover">
                  <source src={campusTourVideo.url} />
                </video>
              ) : (
                <iframe src={campusTourVideo.url} title="SRU campus tour" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen className="h-full w-full" />
              )}
            </div>
          </Reveal>
        )}

        <div className="mt-12 grid auto-rows-[150px] grid-flow-dense grid-cols-2 gap-3 sm:auto-rows-[190px] lg:grid-cols-4 lg:auto-rows-[200px] lg:gap-4">
          {slots.map((s, i) => {
            const src = gallery[s.key];
            const common = `group relative overflow-hidden rounded-3xl ${s.span}`;
            if (src) {
              return (
                <Reveal key={s.key} delay={(i % 4) * 0.05} className={s.span}>
                  <button type="button" onClick={() => setLb({ src, label: s.label })} className={`${common} block h-full w-full text-left`} aria-label={`View ${s.label} photograph`}>
                    <div className="absolute inset-0 transition duration-700 ease-out group-hover:scale-[1.06]">
                      <Photo src={src} alt={`${s.label} at Shri Rawatpura Sarkar University`} sizes="(min-width:1024px) 30vw, 50vw" />
                    </div>
                    <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent opacity-80 transition group-hover:opacity-100" />
                    <span className="absolute bottom-4 left-5 text-[15px] font-bold text-white">{s.label}</span>
                    <Maximize2 size={18} aria-hidden="true" className="absolute right-4 top-4 text-white opacity-0 transition group-hover:opacity-100" />
                  </button>
                </Reveal>
              );
            }
            return (
              <Reveal key={s.key} delay={(i % 4) * 0.05} className={s.span}>
                <div className={`${common} flex h-full flex-col justify-end border border-line p-5 ${i % 3 === 0 ? "bg-[#FFF3E2]" : "bg-white"}`}>
                  <span aria-hidden="true" className="absolute right-4 top-4 text-sm font-bold tabular-nums tracking-[0.2em] text-orange">{String(i + 1).padStart(2, "0")}</span>
                  <span className="text-lg font-bold leading-tight tracking-tight sm:text-xl">{s.label}</span>
                </div>
              </Reveal>
            );
          })}
        </div>

        <Reveal className="mt-12">
          <EnquireButton section="campus">Explore Campus Life</EnquireButton>
        </Reveal>
      </div>
      {lb && <Lightbox {...lb} onClose={() => setLb(null)} />}
    </section>
  );
}
