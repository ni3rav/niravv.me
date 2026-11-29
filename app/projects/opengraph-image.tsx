import { ogContentType, ogImageSize, renderOgCard } from "@/lib/og-image";

export const runtime = "nodejs";
export const alt = "projects";
export const size = ogImageSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgCard({
    label: "projects",
    title: "recent work",
    description: "a selection of my recent work and personal projects",
  });
}
