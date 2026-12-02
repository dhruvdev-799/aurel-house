import type { MetadataRoute } from "next";
import { brand } from "@/config/brand";

/** Add each public route here as pages are built. */
const routes = ["/"];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((path) => ({ url: new URL(path, brand.url).toString() }));
}
