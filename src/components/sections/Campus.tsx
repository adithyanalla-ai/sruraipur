"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { SectionHead, Reveal } from "@/components/ui/Reveal";
import { Photo } from "@/components/ui/Media";
import { EnquireButton } from "@/components/ui/Buttons";
import { campusGallery, ILLUSTRATIVE_LABEL, ILLUSTRATIVE_NOTE } from "@/config/assets";
import { campusTourVideo } from "@/config/marketing";

/** Accessible lightbox: focus trap, Esc to close, arrow keys, swipe on touch, visible close/prev/next controls. */
function Lightbox({ index, onChange, onClose }: { index: number; onChange: (i: number) => void; onClose: () => void }) {
  const n = campusGallery.length;
  const item = campusGallery[index];
  const ref = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);
  const go = useCallback((d: number) => onChange((index + d + n) % n), [index, n, onChange]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current?.querySelector<HTMLElement>("[data-close]")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onClose();
      if (e.key === "ArrowRight") return go(1);
      if (e.key === "ArrowLeft") return go(-1);
      if (e.key !== "Tab") return;
      const f = Array.from(ref.current?.querySelectorAll<HTMLElement>("button") ?? []);
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [go, onClose]);

  const btn = "grid h-12 w-12 place-items-center rounded-full bg-white/95 text-ink shadow-soft transition hover:bg-white";
  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={`Campus gallery: ${item.image.label}`}
      className="fixed inset-0 z-[90] flex flex-col bg-ink/95"
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className="flex items-center justify-between p-3 sm:p-5">
        <p className="text-sm font-semibold text-white/80" aria-live="polite">{index + 1} / {n}</p>
        <button data-close type="button" aria-label="Close gallery" onClick={onClose} className={btn}>
          <X size={22} aria-hidden="true" />
        </button>
      </div>
      <div className="relative mx-3 min-h-0 flex-1 sm:mx-16" onClick={onClose}>
        <Image key={item.id} src={item.image.src} alt={item.image.alt} fill sizes="100vw" className="object-contain" priority />
      </div>
      <div className="flex items-center justify-between gap-3 p-3 sm:p-5">
        <button type="button" aria-label="Previous image" onClick={() => go(-1)} className={btn}>
          <ChevronLeft size={22} aria-hidden="true" />
        </button>
        <div className="text-center text-white">
          <p className="text-[15px] font-bold">{item.image.label}</p>
          {item.image.authenticity === "illustrative" && <p className="mt-0.5 text-xs text-white/70">{ILLUSTRATIVE_LABEL}: not an actual SRU facility or event</p>}
        </div>
        <button type="button" aria-label="Next image" onClick={() => go(1)} className={btn}>
          <ChevronRight size={22} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function Campus() {
  const [lb, setLb] = useState<number | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const isVideoFile = /\.(mp4|webm)$/i.test(campusTourVideo.url);
  const close = useCallback(() => {
    setLb(null);
    setTimeout(() => opener.current?.focus?.(), 0);
  }, []);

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
          <Reveal className="mt-10">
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

        <div className="mt-8 grid auto-rows-[150px] grid-cols-2 gap-3 sm:mt-10 sm:auto-rows-[200px] sm:gap-4 lg:grid-cols-4 lg:auto-rows-[210px]">
          {campusGallery.map((g, i) => (
            <Reveal key={g.id} delay={(i % 4) * 0.05} className={`min-h-0 ${g.tile}`}>
              <button
                type="button"
                onClick={(e) => {
                  opener.current = e.currentTarget;
                  setLb(i);
                }}
                className="group relative block h-full w-full overflow-hidden rounded-[20px] bg-[#FFF1DC] text-left"
                aria-label={`Open ${g.image.label} in gallery`}
              >
                <div className="absolute inset-0 transition duration-700 ease-out group-hover:scale-[1.05]">
                  <Photo image={g.image} badge="top-left" sizes={i === 0 ? "(min-width:1024px) 600px, 92vw" : "(min-width:1024px) 300px, 46vw"} />
                </div>
                <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink/60 to-transparent" />
                <span className="absolute bottom-3 left-4 right-4 text-[14px] font-bold leading-tight text-white drop-shadow sm:text-[15px]">{g.image.label}</span>
                <Maximize2 size={16} aria-hidden="true" className="absolute right-3 top-3 text-white opacity-0 drop-shadow transition group-hover:opacity-100 group-focus-visible:opacity-100" />
              </button>
            </Reveal>
          ))}
        </div>

        <p className="mt-5 text-xs leading-relaxed text-muted">{ILLUSTRATIVE_NOTE}</p>
        <Reveal className="mt-7">
          <EnquireButton section="campus">Explore Campus Life</EnquireButton>
        </Reveal>
      </div>
      {lb !== null && <Lightbox index={lb} onChange={setLb} onClose={close} />}
    </section>
  );
}
