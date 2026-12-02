import Image from "next/image";
import type { CSSProperties } from "react";
import { images, type ImageKey } from "@/content/images";
import { cn } from "@/lib/utils";

type PhotoProps = {
  image: ImageKey;
  /** Responsive `sizes` attribute — always match the rendered width. */
  sizes: string;
  /** CSS aspect ratio, e.g. "4 / 5". Or size the frame with `className`. */
  ratio?: string;
  /** Stretch to the parent's box (parent must have a height). */
  fill?: boolean;
  className?: string;
  /** CSS object-position for the crop, e.g. "50% 30%". */
  position?: string;
  /** Preload in <head> — the single LCP image only (Next 16 `preload`). */
  preload?: boolean;
  /** Load immediately without preloading (other above-the-fold images). */
  eager?: boolean;
  quality?: 75 | 90;
  /** Clip-mask reveal when scrolled into view (<ScrollEffects>). */
  reveal?: boolean;
  /** Subtle vertical drift while scrolling (<ScrollEffects>). */
  parallax?: boolean;
  /** Darker loading ground for dark sections. */
  dark?: boolean;
  /** Override alt text (defaults to the registry's description). */
  alt?: string;
};

/**
 * A photograph inside a masked frame. The frame never moves; the inner
 * layer carries the reveal scale and parallax, and the <img> itself carries
 * only the CSS hover zoom, so no two animations fight over one element.
 */
export function Photo({
  image,
  sizes,
  ratio,
  fill,
  className,
  position,
  preload,
  eager,
  quality = 75,
  reveal,
  parallax,
  dark,
  alt,
}: PhotoProps) {
  const img = images[image];
  const style: CSSProperties | undefined = ratio ? { aspectRatio: ratio } : undefined;

  return (
    <div
      className={cn("frame", dark && "frame-dark", fill && "h-full w-full", className)}
      style={style}
      data-reveal-mask={reveal ? "" : undefined}
    >
      <div
        className={cn(
          "absolute inset-x-0",
          parallax ? "-top-[8%] -bottom-[8%]" : "inset-y-0",
        )}
        data-media-inner=""
        data-parallax={parallax ? "" : undefined}
      >
        <Image
          src={img.src}
          alt={alt ?? img.alt}
          fill
          sizes={sizes}
          quality={quality}
          preload={preload}
          loading={eager ? "eager" : undefined}
          className="object-cover"
          style={position ? { objectPosition: position } : undefined}
        />
      </div>
    </div>
  );
}
