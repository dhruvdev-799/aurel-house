import Link from "next/link";
import { brand } from "@/config/brand";
import { catalogue } from "@/content/home";

function Mark() {
  return (
    <span className="flex shrink-0 items-center gap-[0.35em] pr-[0.35em]">
      <span>{brand.wordmark}</span>
      <span
        aria-hidden="true"
        className="inline-block size-[0.18em] rounded-full bg-persimmon"
      />
      <span className="accent text-persimmon">{brand.descriptor}</span>
      <span
        aria-hidden="true"
        className="inline-block size-[0.18em] rounded-full bg-persimmon"
      />
    </span>
  );
}

/**
 * Footer: a slow wordmark marquee (pauses on hover, still under reduced
 * motion), then links and configurable contact details. Empty contact or
 * social values are simply not shown.
 */
export function SiteFooter() {
  const { email, phone, area } = brand.contact;
  const socials = Object.entries(brand.social).filter(([, url]) => Boolean(url));

  return (
    <footer className="overflow-hidden bg-stage text-cream">
      <div aria-hidden="true" className="border-y border-line-dark py-6 lg:py-10">
        <div className="marquee font-display text-[clamp(3rem,1rem+8vw,9rem)] leading-none font-bold uppercase [font-stretch:75%]">
          <Mark />
          <Mark />
        </div>
      </div>

      <div className="mx-auto grid max-w-(--aurel-max-width) gap-12 px-(--aurel-gutter) py-14 sm:grid-cols-2 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-4">
          <p className="max-w-xs text-lg leading-snug">
            Cakes, patisserie and catering, made to order by a chef with{" "}
            {brand.yearsExperience}+ years at the bench.
          </p>
          <Link href={brand.enquiry.href} className="btn btn-signature mt-6">
            <span>Request a quotation</span>
          </Link>
        </div>

        <nav aria-label="Footer" className="contents">
          <div className="lg:col-span-2 lg:col-start-6">
            <p className="text-sm text-ash">Explore</p>
            <ul className="mt-4 space-y-1">
              {brand.navigation.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="link-draw">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-3">
            <p className="text-sm text-ash">Repertoire</p>
            <ul className="mt-4 space-y-1">
              {catalogue.categories.map((category) => (
                <li key={category.id}>
                  <Link href={`/#${catalogue.id}`} className="link-draw">
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        <div className="lg:col-span-2">
          <p className="text-sm text-ash">Contact</p>
          <ul className="mt-4 space-y-1">
            {email ? (
              <li>
                <a href={`mailto:${email}`} className="link-draw">
                  {email}
                </a>
              </li>
            ) : null}
            {phone ? (
              <li>
                <a href={`tel:${phone.replace(/\s+/g, "")}`} className="link-draw">
                  {phone}
                </a>
              </li>
            ) : null}
            {area ? <li className="py-1.5 text-ash">{area}</li> : null}
            <li>
              <Link href={brand.enquiry.href} className="link-draw">
                Enquire online
              </Link>
            </li>
            {socials.map(([network, url]) => (
              <li key={network}>
                <a
                  href={url}
                  className="link-draw capitalize"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {network}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mx-auto flex max-w-(--aurel-max-width) flex-col gap-2 border-t border-line-dark px-(--aurel-gutter) py-6 text-xs text-ash sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {brand.legalName} · {brand.descriptor}
        </p>
        <Link href="/credits" className="link-draw self-start sm:self-auto">
          Photography credits
        </Link>
      </div>
    </footer>
  );
}
