import type { Metadata } from "next";
import { images } from "@/content/images";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = {
  title: "Photography credits",
  robots: { index: false },
};

/** Attribution for third-party photographs, as their licences require. */
export default function CreditsPage() {
  const credited = Object.values(images).filter((image) => image.credit);

  return (
    <Container className="pt-36 pb-24">
      <h1 className="text-[clamp(3rem,2rem+4vw,6rem)] text-cream">Photography credits</h1>
      <p className="mt-6 max-w-xl text-base leading-relaxed text-ash">
        Photographs on this site are used under the licences listed below, via Wikimedia
        Commons.
      </p>
      <ul className="mt-14 border-t border-line-dark">
        {credited.map((image) => (
          <li
            key={image.src}
            className="grid gap-2 border-b border-line-dark py-5 text-sm sm:grid-cols-[1.4fr_1fr_auto] sm:items-baseline sm:gap-6"
          >
            <span className="text-cream">{image.alt}</span>
            <span className="text-ash">{image.credit!.author}</span>
            <span className="flex gap-4">
              <a
                href={image.credit!.licenceUrl}
                className="link-draw tracking-normal text-persimmon normal-case"
                rel="noopener noreferrer license"
              >
                {image.credit!.licence}
              </a>
              <a
                href={image.credit!.source}
                className="link-draw tracking-normal text-persimmon normal-case"
                rel="noopener noreferrer"
              >
                Source
              </a>
            </span>
          </li>
        ))}
      </ul>
    </Container>
  );
}
