import { ScrollFX } from "@/components/motion/scroll-fx";
import { Hero } from "@/components/sections/hero/hero";
import { Overture } from "@/components/sections/overture";
import { About } from "@/components/sections/about";
import { Repertoire } from "@/components/sections/repertoire/repertoire";
import { Process } from "@/components/sections/process";
import { Occasions } from "@/components/sections/occasions";
import { PassGallery } from "@/components/sections/pass-gallery";
import { Gallery } from "@/components/sections/gallery";
import { Testimonials } from "@/components/sections/testimonials/testimonials";
import { Faq } from "@/components/sections/faq";
import { Quote } from "@/components/sections/quote/quote";

/**
 * Homepage, in order of a visitor's questions:
 * who is this → who is behind it → what do they make → how → for which
 * occasions → what does it look like → what do people say → practical
 * answers → ask for a quotation.
 *
 * Light and dark alternate with purpose: dark stages for drama and food
 * photography, porcelain and linen scenes for the people and the process.
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <ScrollFX>
        <Overture />
        <About />
        <Repertoire />
        <Process />
        <Occasions />
        <PassGallery />
        <Gallery />
        <Testimonials />
        <Faq />
        <Quote />
      </ScrollFX>
    </>
  );
}
