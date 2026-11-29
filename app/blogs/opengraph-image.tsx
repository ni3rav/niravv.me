import { ogContentType, ogImageSize, renderOgCard } from "@/lib/og-image";

export const runtime = "nodejs";
export const alt = "blog";
export const size = ogImageSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgCard({
    label: "writing",
    title: "blog",
    description: "thoughts, ideas, and insights on web design and development",
  });
}
