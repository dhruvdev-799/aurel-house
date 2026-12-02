/**
 * Font loading via next/font — self-hosted at build time, no layout shift.
 *
 * "Culinary Theatre" type system, chosen after testing Bricolage Grotesque,
 * Archivo (condensed) and Syne side by side on the stage palette:
 *
 *   - Bricolage Grotesque (display): set condensed and heavy, its ink-trap
 *     shapes read like a theatre bill rather than a magazine masthead.
 *   - Instrument Serif (accent): italic only, one or two words per heading.
 *     It is the only serif on the site.
 *   - Instrument Sans (text and UI): calm, open, a family match for the accent.
 *
 * TODO(brand): swap for licensed brand fonts via next/font/local if supplied,
 * keeping the CSS variable names.
 */
import { Bricolage_Grotesque, Instrument_Sans, Instrument_Serif } from "next/font/google";

export const fontDisplay = Bricolage_Grotesque({
  subsets: ["latin"],
  // Width axis only (condensed display cut); the optical-size axis added weight without visible benefit.
  axes: ["wdth"],
  variable: "--font-display",
  display: "swap",
  // The display face is set condensed (font-stretch 75%). Next's automatic
  // Arial-based fallback is far wider and reflowed the hero while the font
  // loaded, so fall back to system condensed faces instead (globals.css).
  adjustFontFallback: false,
});

export const fontAccent = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["italic"],
  variable: "--font-accent",
  display: "swap",
});

export const fontSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

/** Apply to <html> so the CSS variables are available everywhere. */
export const fontVariables = `${fontDisplay.variable} ${fontAccent.variable} ${fontSans.variable}`;
