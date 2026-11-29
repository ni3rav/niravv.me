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
      alt: (project?.title || "project").toLowerCase(),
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
      title: "work",
    });
  }

  const technologies = Array.isArray(project.technologies)
    ? project.technologies.filter((tech): tech is string => typeof tech === "string").slice(0, 3)
    : [];

  return renderOgCard({
    label: "project",
    title: project.title || id,
    note: technologies.join(" · "),
    footer: project.year || "",
  });
}
