import { ogContentType, ogImageSize, renderOgCard } from "@/lib/og-image";

export const runtime = "nodejs";
export const alt = "nirav maheta";
export const size = ogImageSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgCard({ home: true });
}
