import Image from "next/image";
import Link from "next/link";
import { overture } from "@/content/home";
import { images } from "@/content/images";
import { Photo } from "@/components/media/photo";

/**
 * Overture — the business in one sentence, straight after the hero. Small
 * photographs sit inside the line between its words; as it scrolls through,
 * the photo slots open and the words light up in reading order. Below it,
 * the range is laid out as a visual index that leads into the repertoire.
 */
export function Overture() {
  return (
    <section
      id={overture.id}
      aria-label="About Aurel House"
      className="relative bg-stage px-(--aurel-gutter) pt-20 pb-24 text-cream lg:pt-32 lg:pb-32"
    >
      <div className="mx-auto max-w-(--aurel-max-width)">
        <p
          data-words=""
          className="font-display text-[clamp(2.1rem,0.9rem+4.6vw,6rem)] leading-[0.98] font-bold tracking-[-0.015em] uppercase [font-stretch:75%]"
        >
          {overture.sentence.map((token, i) =>
            "text" in token ? (
              token.text.split(" ").map((word, j) => (
                <span key={`${i}-${j}`} data-word="">
                  {word}{" "}
                </span>
              ))
            ) : (
              <span
                key={i}
                data-pill="2.3em"
                aria-hidden="true"
                className="relative mx-[0.08em] inline-block h-[0.78em] w-[2.3em] overflow-hidden rounded-full align-[-0.06em]"
              >
                <Image
                  src={images[token.image].src}
                  alt=""
                  fill
                  sizes="12vw"
                  className="object-cover"
                />
              </span>
            ),
          )}
        </p>

        <ul
          aria-label="The range"
          className="mt-16 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:mt-24 lg:grid-cols-5 lg:gap-4"
        >
          {overture.range.map((item, i) => (
            <li
              key={item.name}
              className={i === 4 ? "col-span-2 sm:col-span-1" : undefined}
            >
              <Link
                href="#repertoire"
                data-reveal=""
                className="zoom-on-hover group relative block overflow-hidden rounded-stage-sm"
              >
                <Photo
                  image={item.image}
                  ratio={i === 4 ? "16 / 9" : "3 / 4"}
                  sizes="(min-width: 1024px) 19vw, 50vw"
                  className="sm:aspect-[3/4]!"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-[linear-gradient(to_top,rgb(18_14_12/0.85),transparent_55%)]"
                />
                <span className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
                  <span className="font-display text-[clamp(1.5rem,1.2rem+1vw,2.25rem)] leading-[0.92] font-bold uppercase [font-stretch:75%]">
                    {item.name}
                  </span>
                  <span
                    aria-hidden="true"
                    className="mb-1 flex size-8 shrink-0 items-center justify-center rounded-full bg-cream/15 transition-colors duration-500 group-hover:bg-persimmon group-hover:text-stage"
                  >
                    <svg viewBox="0 0 12 12" className="size-2.5 -rotate-45">
                      <path
                        d="M1 6h10M6.5 1.5 11 6l-4.5 4.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      />
                    </svg>
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
