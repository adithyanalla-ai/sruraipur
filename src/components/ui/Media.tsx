import Image from "next/image";
import type { ImageAsset } from "@/config/assets";

/**
 * Responsive photograph. The parent must be `relative` with a fixed aspect ratio (stable container, no layout shift).
 * Crop is controlled per image via `ImageAsset.position`. Authenticity metadata stays in config/assets.ts; the page carries one
 * concise disclosure per relevant section instead of per-image overlays.
 */
export function Photo({
  image,
  sizes = "(min-width:1024px) 50vw, 100vw",
  priority = false,
  className = "",
}: {
  image: ImageAsset;
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  return (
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
  );
}
