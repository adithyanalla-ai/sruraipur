"use client";
import { university } from "@/config/university";
import { useAssets } from "@/components/providers";

/**
 * Renders the ORIGINAL emblem from /public/brand/sru-emblem.(svg|png|webp) untouched.
 * If the file has not been supplied yet, a neutral temporary "SRU" ring is shown so layouts stay intact.
 * The temporary mark is NOT a recreation of the university emblem and must be replaced before launch.
 */
export function Emblem({ size = 44, className = "" }: { size?: number; className?: string }) {
  const { logo } = useAssets();
  if (logo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={logo} alt="Shri Rawatpura Sarkar University emblem" width={size} height={size} className={`shrink-0 object-contain ${className}`} style={{ width: size, height: size }} />;
  }
  return (
    <span
      role="img"
      aria-label="Shri Rawatpura Sarkar University"
      className={`grid shrink-0 place-items-center rounded-full bg-brand p-[2.5px] ${className}`}
      style={{ width: size, height: size }}
    >
      <span className="grid h-full w-full place-items-center rounded-full bg-white font-extrabold tracking-tight text-crimson" style={{ fontSize: Math.round(size * 0.3) }}>
        SRU
      </span>
    </span>
  );
}

export function Logo({ showLocation = true, size = 46 }: { showLocation?: boolean; size?: number }) {
  return (
    <span className="flex items-center gap-3">
      <Emblem size={size} />
      <span className="flex flex-col leading-[1.1]">
        <span className="gradient-text text-[11.5px] font-bold uppercase tracking-[0.1em] sm:text-[14px] sm:tracking-[0.12em]">{university.nameLines[0]}</span>
        <span className="gradient-text text-[11.5px] font-bold uppercase tracking-[0.1em] sm:text-[14px] sm:tracking-[0.12em]">{university.nameLines[1]}</span>
        {showLocation && <span className="mt-1 hidden text-[10px] font-medium tracking-[0.08em] text-muted sm:block">{university.locationLabel}</span>}
      </span>
    </span>
  );
}
