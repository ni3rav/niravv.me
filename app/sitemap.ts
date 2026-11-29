import type { MetadataRoute } from "next";
import { getAllBlogs } from "@/lib/getBlogs";
import { getAllProjects } from "@/lib/getProjects";
import { siteConfig } from "@/lib/metadata";

const baseUrl = siteConfig.url;

function projectYear(year: unknown): Date | undefined {
  if (typeof year !== "string" || !/^\d{4}$/.test(year)) return undefined;
  return new Date(`${year}-01-01T00:00:00.000Z`);
}

function published(date: string | undefined): Date | undefined {
  if (!date) return undefined;
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const blogs = getAllBlogs()
    .sort(
      (a, b) =>
        (published(b.date)?.getTime() ?? 0) - (published(a.date)?.getTime() ?? 0),
    )
    .map((blog) => {
      const lastModified = published(blog.date);
      return {
        url: `${baseUrl}/blogs/${blog.slug}`,
        changeFrequency: "monthly" as const,
        priority: 0.7,
        ...(lastModified ? { lastModified } : {}),
      };
    });

  const projects = getAllProjects()
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((project) => {
      const lastModified = projectYear(project.year);
      return {
        url: `${baseUrl}/projects/${project.id}`,
        changeFrequency: "monthly" as const,
        priority: 0.8,
        ...(lastModified ? { lastModified } : {}),
      };
    });

  return [
    {
      url: baseUrl,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/about`,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/projects`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/blogs`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/stuff`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    ...blogs,
    ...projects,
  ];
}
