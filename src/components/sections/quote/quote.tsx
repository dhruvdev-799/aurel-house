import { brand } from "@/config/brand";
import { quote } from "@/content/home";
import { Heading } from "@/components/ui/heading";
import { Photo } from "@/components/media/photo";
import { EnquiryForm } from "@/components/sections/quote/enquiry-form";

/**
 * Request a quotation — the curtain call.
 *
 * A dark sheet that rises over the linen FAQ. It opens on a wide,
 * cinematic band — a celebration table, deeply graded — with the invitation
 * set large across it. The form is a separate object: a two-tone card that
 * rises out of the band, an ink rail (where you are, what you chose, what
 * happens next) beside a calm porcelain form in three short stages.
 */
export function Quote() {
  const { email, phone, area } = brand.contact;

  return (
    <section
      id={quote.id}
      aria-labelledby="quote-title"
      className="relative isolate z-20 -mt-8 overflow-hidden rounded-t-[2rem] bg-smoke text-cream lg:rounded-t-[3rem]"
    >
      {/* ---------- The invitation, over the table ---------- */}
      <div className="relative">
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <Photo image={quote.image} sizes="100vw" fill alt="" position="50% 45%" />
          <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(30_24_21/0.55)_0%,rgb(30_24_21/0.62)_45%,var(--aurel-smoke)_100%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(30_24_21/0.7),transparent_70%)]" />
        </div>

        <div className="mx-auto grid max-w-(--aurel-max-width) gap-8 px-(--aurel-gutter) pt-24 pb-40 sm:pb-48 lg:grid-cols-12 lg:items-end lg:gap-6 lg:pt-36 lg:pb-60">
          <Heading
            id="quote-title"
            lines={quote.title}
            className="text-[clamp(3.25rem,1.2rem+7vw,9.5rem)] [text-shadow:0_2px_40px_rgb(18_14_12/0.4)] lg:col-span-8"
          />
          <div className="lg:col-span-4 lg:pb-4">
            <p className="max-w-md text-lg leading-relaxed text-cream/90">{quote.lede}</p>
            {email || phone || area ? (
              <div className="mt-6 space-y-1 text-base">
                {email ? (
                  <a href={`mailto:${email}`} className="link-draw font-semibold">
                    {email}
                  </a>
                ) : null}
                {phone ? (
                  <a
                    href={`tel:${phone.replace(/\s+/g, "")}`}
                    className="link-draw block font-semibold"
                  >
                    {phone}
                  </a>
                ) : null}
                {area ? <p className="text-ash">{area}</p> : null}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Persimmon stage light behind the card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/2 -z-10 h-[40rem] w-[90rem] max-w-[140vw] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgb(228_87_46/0.2),transparent_65%)]"
      />

      {/* ---------- The form, a separate object rising out of the band ---------- */}
      <div className="relative mx-auto -mt-28 max-w-7xl px-(--aurel-gutter) pb-20 sm:-mt-36 lg:-mt-48 lg:pb-32">
        <div
          data-reveal=""
          className="rounded-[1.75rem] bg-porcelain text-ink shadow-[0_60px_120px_-50px_rgb(0_0_0/0.75),0_0_0_1px_rgb(243_238_230/0.06)]"
        >
          <EnquiryForm />
        </div>
      </div>
    </section>
  );
}
