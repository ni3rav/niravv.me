import { getAllProjects } from "@/lib/getProjects";
import { ogContentType, ogImageSize, renderOgCard } from "@/lib/og-image";

export const runtime = "nodejs";
export const alt = "projects";
export const size = ogImageSize;
export const contentType = ogContentType;

export default function Image() {
  const projects = getAllProjects()
    .sort(
      (a, b) =>
        parseInt(String(b.year || "0"), 10) - parseInt(String(a.year || "0"), 10),
    )
    .slice(0, 4);

  return renderOgCard({
    label: "projects",
    lines: projects.map((project) => project.title || project.id),
  });
}
