import type { Line } from "@/content/home";
import { cn } from "@/lib/utils";

type HeadingProps = {
  as?: "h1" | "h2" | "h3" | "p";
  lines: ReadonlyArray<Line>;
  className?: string;
  /** Colour class for accent (italic serif) words. */
  accentClassName?: string;
  /**
   * `scroll`: lines rise when scrolled into view (<ScrollFX>).
   * `hero`:   lines are driven by the hero curtain timeline.
   * `none`:   static.
   */
  motion?: "scroll" | "hero" | "none";
  id?: string;
};

/**
 * Display heading: condensed Bricolage capitals with an optional italic serif
 * accent word. Each line sits in an overflow mask so it can rise into place.
 */
export function Heading({
  as: Tag = "h2",
  lines,
  className,
  accentClassName = "text-persimmon",
  motion = "scroll",
  id,
}: HeadingProps) {
  const lineAttr =
    motion === "hero"
      ? { "data-rise": "" }
      : motion === "scroll"
        ? { "data-line": "" }
        : {};

  return (
    <Tag
      id={id}
      className={cn(
        "font-display leading-[0.88] font-bold tracking-[-0.02em] uppercase [font-stretch:75%]",
        className,
      )}
      data-lines={motion === "scroll" ? "" : undefined}
    >
      {lines.map((line, i) => (
        <span
          key={i}
          className="-mb-[0.08em] block overflow-hidden pt-[0.02em] pb-[0.14em]"
          {...lineAttr}
        >
          <span className="block">
            {line.map((segment, j) =>
              segment.accent ? (
                <span key={j} className={cn("accent", accentClassName)}>
                  {segment.text}
                </span>
              ) : (
                <span key={j}>{segment.text}</span>
              ),
            )}
          </span>
          {i < lines.length - 1 ? " " : null}
        </span>
      ))}
    </Tag>
  );
}
