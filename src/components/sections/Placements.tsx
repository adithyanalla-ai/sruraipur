"use client";
import Image from "next/image";
import { SectionHead, Reveal } from "@/components/ui/Reveal";
import { Photo } from "@/components/ui/Media";
import { EnquireButton } from "@/components/ui/Buttons";
import { images, ILLUSTRATIVE_NOTE } from "@/config/assets";
import { placementStats, placementsConfig, recruiters, testimonials, successStories } from "@/config/placements";

export function Placements() {
  const stats = placementStats.filter((s) => s.verified || placementsConfig.showUnverified);
  const anyUnverified = stats.some((s) => !s.verified);

  return (
    <section id="placements" aria-labelledby="placements-title" className="section-y overflow-hidden bg-white">
      <div className="container-x grid items-center gap-9 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
        {/* Visual storytelling */}
        <Reveal className="relative mx-auto w-full max-w-[560px] pb-12 sm:pb-16 lg:mx-0 lg:max-w-none">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] shadow-soft">
            <Photo image={images.placementDrive} sizes="(min-width:1024px) 540px, 92vw" />
          </div>
          <div className="absolute -bottom-0 right-0 w-[52%] rounded-[22px] border-[6px] border-white bg-white shadow-soft">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
              <Photo image={images.careerMentorship} sizes="(min-width:1024px) 280px, 48vw" />
            </div>
          </div>
          <p className="absolute bottom-2 left-0 max-w-[44%] text-xs leading-snug text-muted">{ILLUSTRATIVE_NOTE}</p>
        </Reveal>

        <div>
          <SectionHead
            id="placements-title"
            label="FROM CLASSROOM TO CAREER"
            lines={["Your Education.", <span key="2" className="gradient-text">Your Next Opportunity.</span>]}
            sub="Placement support and industry connections that help you take the step from classroom to career."
          />

          {stats.length > 0 && (
            <Reveal className="mt-8">
              <dl className="grid gap-6 border-y border-line py-7 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-line">
                {stats.map((s, i) => (
                  <div key={s.label} className={`flex flex-col-reverse justify-end sm:px-5 ${i === 0 ? "sm:pl-0" : ""}`}>
                    <dt className="mt-2 text-[13px] font-semibold leading-snug text-muted">
                      {s.label}
                      <span className="mt-1 block text-xs font-normal leading-snug text-muted/80">{s.note}</span>
                    </dt>
                    <dd className="m-0 whitespace-nowrap text-[clamp(1.6rem,2.5vw,2.1rem)] font-extrabold leading-none tracking-tight">
                      <span className="gradient-text">{s.value}</span>
                      {!s.verified && <span className="align-super text-base text-muted" aria-hidden="true">*</span>}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-xs leading-relaxed text-muted">
                {anyUnverified && "* "}
                {placementsConfig.disclaimer} Highest-package figures describe a past batch and are not an expected salary.
              </p>
            </Reveal>
          )}

          <Reveal className="mt-7">
            <EnquireButton section="placements">Explore Career Opportunities</EnquireButton>
          </Reveal>
        </div>
      </div>

      <div className="container-x mt-12 sm:mt-14">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Recruiters reported by the university</p>
          <ul className="mt-4 grid grid-cols-2 border-l border-t border-line sm:grid-cols-3 lg:grid-cols-6" aria-label="Companies that have recruited from SRU, as reported by the university">
            {recruiters.map((r) => (
              <li key={r.name} className="flex min-h-[72px] items-center justify-center border-b border-r border-line px-4 py-4">
                {r.logo ? (
                  <Image src={r.logo} alt={r.name} width={140} height={44} className="h-8 w-auto object-contain opacity-80" />
                ) : (
                  <span className="text-center text-[15px] font-bold tracking-tight text-ink/45">{r.name}</span>
                )}
              </li>
            ))}
            <li aria-hidden="true" className="border-b border-r border-line" />
          </ul>
          <p className="mt-3 text-xs text-muted">Names as reported by the university. Logos are shown only after SRU confirms each relationship and usage permission.</p>
        </Reveal>

        {successStories.length > 0 && (
          <div className="mt-14 grid gap-6 md:grid-cols-2">
            {successStories.map((s) => (
              <Reveal key={s.name}>
                <article className="rounded-[20px] border border-line bg-ivory p-7">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-crimson">{s.program} · {s.company}</p>
                  <h3 className="mt-3 text-xl font-bold">{s.name}</h3>
                  <p className="mt-3 leading-relaxed text-muted">{s.story}</p>
                </article>
              </Reveal>
            ))}
          </div>
        )}
        {testimonials.length > 0 && (
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <Reveal key={t.name}>
                <figure className="h-full rounded-[20px] bg-ivory p-7">
                  <blockquote className="leading-relaxed">“{t.quote}”</blockquote>
                  <figcaption className="mt-5 text-sm font-semibold">{t.name}<span className="block font-normal text-muted">{t.program}</span></figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
