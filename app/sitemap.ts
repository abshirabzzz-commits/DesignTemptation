import type { MetadataRoute } from "next";
import { PROJECTS } from "@/data/content";
import { fetchProjectsFromBackend } from "@/lib/projects";
import { SITE_URL } from "@/lib/site";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/projects`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/services`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/contact`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/faq`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];

  const liveResult = await fetchProjectsFromBackend();
  const projectList = liveResult.ok && liveResult.data.length > 0 ? liveResult.data : PROJECTS;

  const seenSlugs = new Set<string>();
  const projectRoutes: MetadataRoute.Sitemap = [];
  for (const project of projectList) {
    if (!project.slug || seenSlugs.has(project.slug)) continue;
    seenSlugs.add(project.slug);
    projectRoutes.push({
      url: `${SITE_URL}/projects/${project.slug}`,
      lastModified: project.createdAt ? new Date(project.createdAt) : lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  return [...staticRoutes, ...projectRoutes];
}
