import { ogContentType, ogImageSize, renderOgCard } from "@/lib/og-image";

export const runtime = "nodejs";
export const alt = "misc";
export const size = ogImageSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgCard({
    label: "misc",
    title: "side projects",
    description: "small projects built for fun, outside the main portfolio",
  });
}
