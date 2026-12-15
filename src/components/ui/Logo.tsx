import Image from "next/image";
import { university } from "@/config/university";
import { images } from "@/config/assets";

/**
 * The supplied SRU emblem, shown exactly as provided (never recoloured, stretched or redrawn).
 * Only a circular clip is applied to the artwork's white square margin so it sits cleanly on ivory.
 */
export function Emblem({ className = "h-[42px] w-[42px] sm:h-14 sm:w-14", priority = false }: { className?: string; priority?: boolean }) {
  return (
    <span className={`relative inline-block shrink-0 overflow-hidden rounded-full ${className}`}>
      <Image
        src={images.logo.src}
        alt={images.logo.alt}
        fill
        priority={priority}
        sizes="(min-width:640px) 56px, 42px"
        className="object-contain"
      />
    </span>
  );
}

export function Logo({
  showLocation = true,
  emblemClass,
  priority = false,
}: {
  showLocation?: boolean;
  emblemClass?: string;
  priority?: boolean;
}) {
  return (
    <span className="flex items-center gap-2.5 sm:gap-3.5">
      <Emblem className={emblemClass} priority={priority} />
      <span className="flex flex-col leading-[1.12]">
        <span className="gradient-text text-[11px] font-extrabold uppercase tracking-[0.1em] sm:text-[14.5px] sm:tracking-[0.12em]">{university.nameLines[0]}</span>
        <span className="gradient-text text-[11px] font-extrabold uppercase tracking-[0.1em] sm:text-[14.5px] sm:tracking-[0.12em]">{university.nameLines[1]}</span>
        {showLocation && <span className="mt-1 text-[9.5px] font-medium tracking-[0.06em] text-muted sm:text-[11px]">{university.locationLabel}</span>}
      </span>
    </span>
  );
}
