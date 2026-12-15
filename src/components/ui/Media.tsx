import Image from "next/image";
import { ILLUSTRATIVE_LABEL, type ImageAsset } from "@/config/assets";

/**
 * Responsive photograph. The parent must be `relative` with a fixed aspect ratio (stable container, no layout shift).
 * Crop is controlled per image via `ImageAsset.position`. Illustrative images carry a small, unobtrusive label.
 */
export function Photo({
  image,
  sizes = "(min-width:1024px) 50vw, 100vw",
  priority = false,
  className = "",
  badge = "bottom-right",
}: {
  image: ImageAsset;
  sizes?: string;
  priority?: boolean;
  className?: string;
  /** Where the "Illustrative image" label sits, or false to hide it (decorative use only). */
  badge?: "bottom-right" | "bottom-left" | "top-left" | "top-right" | false;
}) {
  return (
    <>
      <Image
        src={image.src}
        alt={image.alt}
        fill
        priority={priority}
        sizes={sizes}
        placeholder={image.blurDataURL ? "blur" : "empty"}
        blurDataURL={image.blurDataURL}
        style={{ objectPosition: image.position }}
        className={`object-cover ${className}`}
      />
      {badge && image.authenticity === "illustrative" && <IllustrativeBadge position={badge} />}
    </>
  );
}

const POS = {
  "bottom-right": "bottom-2.5 right-2.5",
  "bottom-left": "bottom-2.5 left-2.5",
  "top-left": "left-2.5 top-2.5",
  "top-right": "right-2.5 top-2.5",
} as const;

export function IllustrativeBadge({ position = "bottom-right" }: { position?: keyof typeof POS }) {
  return (
    <span className={`pointer-events-none absolute z-[2] rounded-full bg-ink/55 px-2.5 py-1 text-[10px] font-semibold uppercase leading-none tracking-[0.08em] text-white/95 backdrop-blur-sm ${POS[position]}`}>
      {ILLUSTRATIVE_LABEL}
    </span>
  );
}
