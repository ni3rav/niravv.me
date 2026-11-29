import { getAllProjects } from "@/lib/getProjects";
import { ogContentType, ogImageSize, renderOgCard } from "@/lib/og-image";

export const runtime = "nodejs";
export const size = ogImageSize;
export const contentType = ogContentType;

type IdParams = Promise<{ id: string }> | { id: string };

async function idFrom(params: IdParams) {
  const resolved = await params;
  return resolved.id;
}

export async function generateImageMetadata({ params }: { params: IdParams }) {
  const id = await idFrom(params);
  const project = getAllProjects().find((item) => item.id === id);
  return [
    {
      id: "card",
      alt: project?.title || "project",
      size: ogImageSize,
      contentType: ogContentType,
    },
  ];
}

export default async function Image({ params }: { params: IdParams }) {
  const id = await idFrom(params);
  const project = getAllProjects().find((item) => item.id === id);

  if (!project) {
    return renderOgCard({
      label: "projects",
      title: "recent work",
      description: "a selection of my recent work and personal projects",
    });
  }

  const technologies = Array.isArray(project.technologies)
    ? project.technologies.filter((tech): tech is string => typeof tech === "string")
    : undefined;

  return renderOgCard({
    label: "project",
    title: project.title || id,
    description: project.description,
    tags: technologies,
    footer: project.year || "nirav",
  });
}
