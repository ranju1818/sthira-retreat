import type { MetadataRoute } from "next";
import { site } from "@/content/site";

/** Previews are closed to crawlers. Indexing is enabled explicitly at launch. */
export default function robots(): MetadataRoute.Robots {
  if (!site.indexable) {
    return { rules: [{ userAgent: "*", disallow: "/" }] };
  }
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin"] }],
    sitemap: `${site.url}/sitemap.xml`,
  };
}
