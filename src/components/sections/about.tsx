import { about, stats } from "@/content/home";
import { Heading } from "@/components/ui/heading";
import { ButtonLink } from "@/components/ui/button-link";
import { Photo } from "@/components/media/photo";
import { CountUp } from "@/components/interactive/count-up";

/**
 * About the chef — the main trust section, on porcelain. A tall portrait of
 * hands at work with a second photograph overlapping it, the 30+ years set
 * at monumental size (it counts up once when it enters), and the story in
 * two short paragraphs. Only verified statistics from `stats` are shown.
 */
export function About() {
  const verified = stats.filter((stat) => stat.verified);
  const [lead, ...others] = verified;

  return (
    <section
      id={about.id}
      aria-labelledby="about-title"
      className="relative z-10 -mt-8 rounded-t-[2rem] bg-porcelain text-ink lg:rounded-t-[3rem]"
    >
      <div className="mx-auto grid max-w-(--aurel-max-width) gap-14 px-(--aurel-gutter) py-20 lg:grid-cols-12 lg:gap-6 lg:py-28">
        {/* Photographs */}
        <div className="relative lg:col-span-5">
          <div data-reveal="" className="overflow-hidden rounded-stage">
            <Photo
              image={about.portrait}
              ratio="4 / 5"
              sizes="(min-width: 1024px) 38vw, 100vw"
              position="55% 50%"
            />
          </div>
          <div
            data-speed-y="-14"
            className="absolute right-[-0.75rem] bottom-[-2.5rem] w-[46%] overflow-hidden rounded-stage-sm border-[8px] border-porcelain sm:right-[-1.5rem] lg:right-[-3.5rem] lg:bottom-[12%]"
          >
            <Photo
              image={about.detail}
              ratio="1 / 1"
              sizes="(min-width: 1024px) 18vw, 44vw"
            />
          </div>
        </div>

        {/* Story */}
        <div className="flex flex-col lg:col-span-6 lg:col-start-7">
          <Heading
            id="about-title"
            lines={about.title}
            accentClassName="text-persimmon"
            className="text-[clamp(3rem,1.5rem+5.6vw,8rem)]"
          />

          {lead ? (
            <div className="mt-10 flex items-end gap-5 border-t border-line-light pt-8 lg:mt-14">
              <CountUp
                value={lead.value}
                suffix={lead.suffix}
                className="font-display text-[clamp(6rem,3rem+9vw,12rem)] leading-[0.78] font-bold text-persimmon-deep [font-stretch:75%] tabular-nums"
              />
              <p className="max-w-[12rem] pb-2 text-base leading-snug font-medium">
                {lead.label}
              </p>
            </div>
          ) : null}

          <p className="mt-8 max-w-xl text-lg leading-relaxed">{about.lede}</p>
          <div className="mt-4 max-w-xl space-y-4 text-base leading-relaxed text-ink-soft">
            {about.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <ul aria-label="Disciplines" className="mt-8 flex flex-wrap gap-2">
            {about.disciplines.map((item) => (
              <li
                key={item}
                className="rounded-full px-4 py-2 text-sm font-medium shadow-[inset_0_0_0_1px_var(--aurel-line-light)]"
              >
                {item}
              </li>
            ))}
          </ul>

          {others.length > 0 ? (
            <dl className="mt-10 grid gap-6 border-t border-line-light pt-8 sm:grid-cols-2">
              {others.map((stat) => (
                <div key={stat.label}>
                  <dt className="text-sm text-ink-soft">{stat.label}</dt>
                  <dd>
                    <CountUp
                      value={stat.value}
                      suffix={stat.suffix}
                      className="font-display text-6xl leading-none font-bold [font-stretch:75%]"
                    />
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}

          <ButtonLink href="#quote" variant="ink" className="mt-10 self-start">
            Talk to the chef about your occasion
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
