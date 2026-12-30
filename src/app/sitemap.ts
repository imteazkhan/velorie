import type { MetadataRoute } from "next";
import { catalog, collections } from "@/lib/catalog";
import { posts } from "@/lib/journal";
import { site } from "@/lib/site";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/shop", "/collections", "/our-story", "/ingredients", "/journal", "/contact", "/faqs", "/shipping-returns", "/privacy", "/terms", ...catalog.map((p) => `/product/${p.slug}`), ...collections.map((c) => `/collections/${c.slug}`), ...posts.map((p) => `/journal/${p.slug}`)].map((u) => ({ url: site.url + u }));
}
