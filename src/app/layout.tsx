import type { Metadata, Viewport } from "next";
import { brand } from "@/config/brand";
import { fontVariables } from "@/lib/fonts";
import { env } from "@/lib/env";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { CustomCursor } from "@/components/interactive/custom-cursor";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(brand.url),
  title: {
    default: `${brand.name} · ${brand.descriptor}`,
    template: `%s · ${brand.name}`,
  },
  description: brand.description,
  applicationName: brand.name,
  alternates: { canonical: "/" },
  // No indexing until launch (NEXT_PUBLIC_SITE_INDEXABLE=1).
  robots: env.indexable ? undefined : { index: false, follow: false },
  openGraph: {
    type: "website",
    siteName: brand.name,
    locale: brand.locale,
    url: "/",
    title: `${brand.name} · ${brand.descriptor}`,
    description: brand.description,
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: brand.themeColor,
};

/** Marks JS as available before first paint, so entrance states never flash. */
const jsFlag = `document.documentElement.classList.add("js")`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang={brand.language} className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: jsFlag }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="fixed top-3 left-3 z-[100] -translate-y-24 rounded-full bg-persimmon px-5 py-3 text-sm font-semibold text-stage transition-transform focus:translate-y-0"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <CustomCursor />
      </body>
    </html>
  );
}
