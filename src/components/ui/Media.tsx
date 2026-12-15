import Image from "next/image";

/** Responsive photo with sensible defaults. Only rendered when a real asset exists. */
export function Photo({
  src,
  alt,
  priority = false,
  sizes = "(min-width:1024px) 50vw, 100vw",
  className = "",
}: {
  src: string;
  alt: string;
  priority?: boolean;
  sizes?: string;
  className?: string;
}) {
  return <Image src={src} alt={alt} fill priority={priority} sizes={sizes} className={`object-cover ${className}`} />;
}

/** Abstract nested-arch line art used when no authentic photograph has been supplied yet. */
export function ArchLines({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 520" className={className} fill="none" aria-hidden="true" preserveAspectRatio="xMidYMax slice">
      <defs>
        <linearGradient id="archg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F58220" stopOpacity="0.55" />
          <stop offset="1" stopColor="#C92026" stopOpacity="0.55" />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3, 4].map((i) => {
        const inset = 26 + i * 34;
        const r = 200 - inset;
        return <path key={i} d={`M${inset} 520 V${210} A${r} ${r} 0 0 1 ${400 - inset} 210 V520`} stroke="url(#archg)" strokeWidth={i === 0 ? 2 : 1.4} opacity={1 - i * 0.14} />;
      })}
      <circle cx="200" cy="150" r="34" fill="#FFB52E" opacity="0.5" />
    </svg>
  );
}
