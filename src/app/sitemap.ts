import type { MetadataRoute } from "next";
import { publicRoutes, site } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return publicRoutes.map((route) => ({
    url: `${site.url}${route === "/" ? "" : route}`,
    changeFrequency: route === "/privacy" || route === "/terms" ? "yearly" : "monthly",
    priority: route === "/" ? 1 : route === "/retreats/malta" ? 0.9 : 0.6,
  }));
}
