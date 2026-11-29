import { ogContentType, ogImageSize, renderOgCard } from "@/lib/og-image";

export const runtime = "nodejs";
export const alt = "nirav — fullstack developer";
export const size = ogImageSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgCard({
    title: "nirav",
    description: "fullstack developer and computer science student",
    footer: "",
  });
}
