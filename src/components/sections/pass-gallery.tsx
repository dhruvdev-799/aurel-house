import { pass } from "@/content/home";
import { Heading } from "@/components/ui/heading";
import { Photo } from "@/components/media/photo";
import { cn } from "@/lib/utils";

/**
 * Per column: direction, loop duration, a head start (a negative delay, so
 * the columns never line up) and the crop rhythm of its frames.
 */
const columns = [
  {
    direction: "loop-up",
    loop: "58s",
    start: "-12s",
    ratios: ["4 / 5", "1 / 1", "3 / 4", "4 / 5"],
  },
  {
    direction: "loop-down",
    loop: "74s",
    start: "-31s",
    ratios: ["1 / 1", "4 / 5", "4 / 3", "3 / 4"],
  },
  {
    direction: "loop-up",
    loop: "50s",
    start: "-27s",
    ratios: ["3 / 4", "4 / 3", "4 / 5", "1 / 1"],
  },
] as const;

/**
 * From the pass — a living wall on porcelain. Three columns move
 * continuously: up, down, up, each at its own pace. Each column renders its
 * four frames twice and travels exactly half its height, so the loop point
 * is seamless. Pure CSS transform animation on the compositor (no scroll
 * listeners, no layout work), always moving — there is no pause control;
 * the system reduced-motion preference turns it into a still wall. Two
 * columns on phones, inside a fixed-height window so the page does not grow.
 */
export function PassGallery() {
  return (
    <section
      id={pass.id}
      aria-labelledby="pass-title"
      className="relative z-10 -mt-8 overflow-hidden rounded-t-[2rem] bg-porcelain text-ink lg:rounded-t-[3rem]"
    >
      <div className="mx-auto max-w-(--aurel-max-width) px-(--aurel-gutter) pt-20 lg:pt-28">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <Heading
            id="pass-title"
            lines={pass.title}
            className="text-[clamp(3rem,1.2rem+7vw,9.5rem)]"
          />
          <p className="max-w-xs text-base leading-relaxed text-ink-soft">{pass.lede}</p>
        </div>

        <div
          id="pass-wall"
          aria-label="Dishes, bakes and finished pieces"
          role="group"
          className="mt-12 grid h-[78svh] max-h-[52rem] min-h-[30rem] grid-cols-2 gap-3 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_10%,black_90%,transparent)] sm:gap-4 lg:mt-16 lg:grid-cols-3 lg:gap-6"
        >
          {pass.columns.map((images, c) => {
            const column = columns[c]!;
            return (
              <div key={c} className={cn("relative", c === 2 && "hidden lg:block")}>
                <ul
                  className={cn(
                    "flex flex-col gap-3 pb-3 sm:gap-4 sm:pb-4 lg:gap-6 lg:pb-6",
                    column.direction,
                  )}
                  style={
                    {
                      "--loop": column.loop,
                      "--start": column.start,
                    } as React.CSSProperties
                  }
                >
                  {[0, 1].map((copy) =>
                    images.map((key, r) => (
                      <li
                        key={`${copy}-${key}`}
                        aria-hidden={copy === 1 ? true : undefined}
                      >
                        <Photo
                          image={key}
                          ratio={column.ratios[r]}
                          sizes="(min-width: 1024px) 30vw, 48vw"
                          className="rounded-stage-sm lg:rounded-stage"
                          alt={copy === 1 ? "" : undefined}
                        />
                      </li>
                    )),
                  )}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
      <div className="h-20 lg:h-28" />
    </section>
  );
}
