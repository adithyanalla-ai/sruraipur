"use client";
import Image from "next/image";
import { SectionHead, Reveal } from "@/components/ui/Reveal";
import { EnquireButton } from "@/components/ui/Buttons";
import { placementStats, placementsConfig, recruiters, testimonials, successStories } from "@/config/placements";

function MarqueeRow({ reverse = false }: { reverse?: boolean }) {
  const items = recruiters;
  const row = (dup: boolean) => (
    <ul className={`flex shrink-0 items-center gap-12 pr-12 ${dup ? "marquee-dup" : ""}`} aria-hidden={dup || undefined}>
      {items.map((r) => (
        <li key={r.name + dup} className="flex shrink-0 items-center">
          {r.logo ? (
            <Image src={r.logo} alt={dup ? "" : r.name} width={140} height={44} className="h-9 w-auto object-contain opacity-70 grayscale transition hover:opacity-100 hover:grayscale-0" />
          ) : (
            <span className="whitespace-nowrap text-2xl font-bold tracking-tight text-ink/35 transition hover:text-crimson sm:text-3xl">{r.name}</span>
          )}
        </li>
      ))}
    </ul>
  );
  return (
    <div className="marquee overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
      <div className={`marquee-track flex w-max animate-marquee ${reverse ? "[animation-direction:reverse]" : ""}`}>
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}

export function Placements() {
  const stats = placementStats.filter((s) => s.verified || placementsConfig.showUnverified);
  const anyUnverified = stats.some((s) => !s.verified);

  return (
    <section id="placements" aria-labelledby="placements-title" className="section-y overflow-hidden bg-white">
      <div className="container-x">
        <SectionHead
          id="placements-title"
          label="FROM CLASSROOM TO CAREER"
          lines={["Your Education.", <span key="2" className="gradient-text">Your Next Opportunity.</span>]}
          sub="Placement support and industry connections that help you take the step from classroom to career."
        />

        {stats.length > 0 && (
          <Reveal className="mt-14">
            <dl className="grid gap-10 border-y border-line py-10 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-line">
              {stats.map((s, i) => (
                <div key={s.label} className={`flex flex-col-reverse sm:px-8 ${i === 0 ? "sm:pl-0" : ""}`}>
                  <dt className="mt-3 max-w-[16rem] text-sm font-semibold text-muted">
                    {s.label}
                    <span className="mt-1 block text-xs font-normal text-muted/80">{s.note}</span>
                  </dt>
                  <dd className="m-0 text-5xl font-extrabold tracking-tight lg:text-6xl">
                    <span className="gradient-text">{s.value}</span>
                    {!s.verified && <span className="align-super text-xl text-muted" aria-hidden="true">*</span>}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-xs leading-relaxed text-muted">
              {anyUnverified && "* "}
              {placementsConfig.disclaimer}
            </p>
          </Reveal>
        )}
      </div>

      <div className="mt-14 space-y-6" role="group" aria-label="Companies that have recruited from SRU, as reported by the university">
        <p className="container-x text-xs font-semibold uppercase tracking-[0.2em] text-muted">Recruiters reported by the university</p>
        <MarqueeRow />
        <MarqueeRow reverse />
      </div>

      <div className="container-x">
        {successStories.length > 0 && (
          <div className="mt-20 grid gap-6 md:grid-cols-2">
            {successStories.map((s) => (
              <Reveal key={s.name}>
                <article className="rounded-3xl border border-line bg-ivory p-8">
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
                <figure className="h-full rounded-3xl bg-ivory p-7">
                  <blockquote className="leading-relaxed">“{t.quote}”</blockquote>
                  <figcaption className="mt-5 text-sm font-semibold">{t.name}<span className="block font-normal text-muted">{t.program}</span></figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        )}

        <Reveal className="mt-14 text-center sm:text-left">
          <EnquireButton section="placements">Explore Career Opportunities</EnquireButton>
        </Reveal>
      </div>
    </section>
  );
}
