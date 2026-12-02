import type { MetadataRoute } from "next";
import { brand } from "@/config/brand";
import { env } from "@/lib/env";

/** Crawlable only when NEXT_PUBLIC_SITE_INDEXABLE=1 (see src/lib/env.ts). */
export default function robots(): MetadataRoute.Robots {
  if (!env.indexable) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${brand.url}/sitemap.xml`,
  };
}
