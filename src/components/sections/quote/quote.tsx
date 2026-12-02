import { brand } from "@/config/brand";
import { quote } from "@/content/home";
import { Heading } from "@/components/ui/heading";
import { EnquiryForm } from "@/components/sections/quote/enquiry-form";
import { emailLink, whatsappLink } from "@/lib/enquiry-intent";

const isDev = process.env.NODE_ENV === "development";

/**
 * Act VIII — curtain call. The persimmon scene: a short promise, the
 * three-step form on a dark card, and direct email / WhatsApp routes that
 * appear only when the real business contacts are configured.
 */
export function Quote() {
  const mail = emailLink("Enquiry from the website");
  const wa = whatsappLink();
  const { phone, area } = brand.contact;

  return (
    <section
      id={quote.id}
      aria-labelledby="quote-title"
      className="relative bg-persimmon text-stage"
    >
      <div className="mx-auto grid max-w-(--aurel-max-width) gap-10 px-(--aurel-gutter) py-20 lg:grid-cols-12 lg:gap-6 lg:py-28">
        <div className="lg:col-span-4">
          <Heading
            id="quote-title"
            lines={quote.title}
            accentClassName="text-stage"
            className="text-[clamp(3.25rem,1.4rem+6vw,8rem)]"
          />
          <p className="mt-6 max-w-sm text-lg leading-relaxed">{quote.lede}</p>

          {mail || wa || phone ? (
            <div className="mt-10 border-t border-stage/25 pt-6">
              <p className="text-sm font-semibold">Prefer to talk directly?</p>
              <div className="mt-3 flex flex-wrap gap-3">
                {wa ? (
                  <a
                    href={wa}
                    className="btn btn-ink"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>WhatsApp</span>
                  </a>
                ) : null}
                {mail ? (
                  <a href={mail} className="btn btn-ink">
                    <span>Email</span>
                  </a>
                ) : null}
                {phone ? (
                  <a href={`tel:${phone.replace(/\s+/g, "")}`} className="btn btn-ink">
                    <span>Call {phone}</span>
                  </a>
                ) : null}
              </div>
              {area ? <p className="mt-3 text-sm">{area}</p> : null}
            </div>
          ) : isDev ? (
            <p className="mt-10 rounded-2xl border-2 border-dashed border-stage/40 p-4 text-sm">
              Development note: email, WhatsApp and phone buttons appear here once the
              real business details are set in <code>src/config/brand.ts</code>.
            </p>
          ) : null}
        </div>

        <div className="relative rounded-[1.75rem] bg-stage p-6 text-cream sm:p-10 lg:col-span-7 lg:col-start-6">
          <EnquiryForm />
        </div>
      </div>
    </section>
  );
}
