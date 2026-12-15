"use client";
import { SectionHead, Reveal } from "@/components/ui/Reveal";
import { Photo } from "@/components/ui/Media";
import { useAssets } from "@/components/providers";
import { advantages } from "@/config/marketing";

type Variant = "photo" | "gradient" | "ink" | "white" | "tint";
const layout: Record<string, { span: string; variant: Variant; photo?: "classrooms" | "campus" | "innovation" | "labs" }> = {
  industry: { span: "sm:col-span-2 lg:col-span-7 lg:row-span-2", variant: "photo", photo: "classrooms" },
  skills: { span: "lg:col-span-5", variant: "white" },
  facilities: { span: "lg:col-span-5", variant: "gradient" },
  scholarships: { span: "lg:col-span-4", variant: "white" },
  placements: { span: "lg:col-span-4", variant: "tint" },
  mentorship: { span: "lg:col-span-4", variant: "white" },
  international: { span: "lg:col-span-5", variant: "tint" },
  innovation: { span: "sm:col-span-2 lg:col-span-7", variant: "ink", photo: "innovation" },
};

export function Advantage() {
  const assets = useAssets();
  const photoFor = (k?: string) => {
    if (k === "innovation") return assets.innovation ?? assets.gallery.labs;
    if (k === "classrooms") return assets.gallery.classrooms ?? assets.gallery.campus;
    if (k) return assets.gallery[k];
    return undefined;
  };

  return (
    <section id="about" aria-labelledby="advantage-title" className="section-y bg-ivory">
      <div className="container-x">
        <SectionHead
          id="advantage-title"
          label="THE SRU ADVANTAGE"
          lines={["More Than a Degree.", <span key="2" className="gradient-text">A Foundation for Your Future.</span>]}
        />

        <div className="mt-12 grid auto-rows-[minmax(210px,auto)] gap-4 sm:grid-cols-2 lg:grid-cols-12">
          {advantages.map((a, i) => {
            const cfg = layout[a.id];
            const photo = photoFor(cfg.photo);
            const n = String(i + 1).padStart(2, "0");
            const hasPhoto = cfg.variant === "photo" && photo;
            const dark = cfg.variant === "gradient" || cfg.variant === "ink" || hasPhoto;
            const bg =
              cfg.variant === "gradient"
                ? "bg-brand text-white"
                : cfg.variant === "ink"
                  ? "bg-ink text-white"
                  : cfg.variant === "tint"
                    ? "bg-[#FFF3E2] text-ink"
                    : cfg.variant === "photo"
                      ? photo ? "bg-ink text-white" : "bg-gradient-to-br from-[#FFE9CC] via-[#FFF3E2] to-white text-ink"
                      : "border border-line bg-white text-ink";
            return (
              <Reveal key={a.id} delay={(i % 3) * 0.06} className={`${cfg.span}`}>
                <article className={`group relative flex h-full min-h-[210px] flex-col justify-between overflow-hidden rounded-[28px] p-7 transition duration-500 hover:-translate-y-1 hover:shadow-soft sm:p-8 ${bg}`}>
                  {photo && cfg.photo && (
                    <>
                      <div className="absolute inset-0 transition duration-700 group-hover:scale-105">
                        <Photo src={photo} alt="" sizes="(min-width:1024px) 58vw, 100vw" />
                      </div>
                      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/50 to-ink/10" />
                    </>
                  )}
                  <span className={`relative text-sm font-bold tabular-nums tracking-[0.2em] ${dark ? "text-gold" : "text-orange"}`}>{n}</span>
                  <div className="relative mt-10">
                    <h3 className={`font-bold leading-tight tracking-tight ${cfg.span.includes("col-span-7") ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl"}`}>{a.title}</h3>
                    <p className={`mt-3 max-w-md text-[15px] leading-relaxed ${dark ? "text-white/80" : "text-muted"}`}>{a.body}</p>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
