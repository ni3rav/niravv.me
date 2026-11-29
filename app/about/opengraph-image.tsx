import { ogContentType, ogImageSize, renderOgCard } from "@/lib/og-image";

export const runtime = "nodejs";
export const alt = "about nirav";
export const size = ogImageSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgCard({
    label: "about",
    title: "nirav",
    description: "fullstack developer and computer science student",
  });
}
