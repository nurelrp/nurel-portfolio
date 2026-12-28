import type { MetadataRoute } from "next";
import { projects } from "@/infrastructure/projects";
import { siteUrl } from "@/infrastructure/site";

/** The list of pages for search engines. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: siteUrl }, ...projects.map(({ id }) => ({ url: `${siteUrl}/projects/${id}` }))];
}
