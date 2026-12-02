import { ScrollFX } from "@/components/motion/scroll-fx";
import { Hero } from "@/components/sections/hero/hero";
import { Intro } from "@/components/sections/intro";
import { Catalogue } from "@/components/sections/catalogue/catalogue";
import { Craft } from "@/components/sections/craft";
import { Pathways } from "@/components/sections/pathways";
import { Gallery } from "@/components/sections/gallery/gallery";
import { Trust } from "@/components/sections/trust";
import { Quote } from "@/components/sections/quote/quote";

/**
 * Homepage rhythm (light and dark by purpose, not by alternation):
 *   hero (dark, cinematic) → intro + repertoire (porcelain, reading and choosing)
 *   → how it is made (dark, story) → ways to order (linen, deciding)
 *   → gallery (dark, portfolio) → trust (porcelain) → quotation (persimmon)
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <ScrollFX>
        <Intro />
        <Catalogue />
        <Craft />
        <Pathways />
        <Gallery />
        <Trust />
        <Quote />
      </ScrollFX>
    </>
  );
}
