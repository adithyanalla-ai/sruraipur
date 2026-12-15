import Image from "next/image";
import { Reveal } from "@/components/ui/Reveal";
import { recruiterLogos } from "@/config/recruiters";

/** Logo wall rendered from src/config/recruiters.ts. Flex-wrap + centring keeps every incomplete final row centred at all widths. */
export function RecruiterWall() {
  return (
    <Reveal>
      <div className="text-center">
        <h3 id="recruiters-title" className="text-[15px] font-bold uppercase tracking-[0.22em] text-ink sm:text-base">
          Our <span className="text-orange">Recruiters</span>
        </h3>
        <p className="mt-1.5 text-xs text-muted">Source: university-reported</p>
      </div>
      <ul aria-labelledby="recruiters-title" className="recruiter-wall mx-auto mt-6 flex max-w-[1180px] flex-wrap justify-center gap-3 sm:gap-4">
        {recruiterLogos.map((r) => {
          const wide = r.width / r.height > 2.4;
          // Optical sizing: wordmarks are width-limited, compact emblems height-limited.
          const maxW = (wide ? 90 : 78) * (r.scale ?? 1);
          const maxH = (wide ? 64 : 84) * (r.scale ?? 1);
          return (
            <li key={r.id} className="recruiter-card">
              <Image
                src={r.src}
                alt={r.alt}
                width={r.width}
                height={r.height}
                                unoptimized // already optimised at build time; serving the file as-is keeps the lettering sharp
                className="recruiter-logo"
                style={{ maxWidth: `${maxW}%`, maxHeight: `${maxH}%` }}
              />
            </li>
          );
        })}
      </ul>
    </Reveal>
  );
}
