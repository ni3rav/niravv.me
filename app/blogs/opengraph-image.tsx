import { getAllBlogs } from "@/lib/getBlogs";
import { ogContentType, ogImageSize, renderOgCard } from "@/lib/og-image";

export const runtime = "nodejs";
export const alt = "blog";
export const size = ogImageSize;
export const contentType = ogContentType;

export default function Image() {
  const posts = getAllBlogs()
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 4);

  return renderOgCard({
    label: "blog",
    lines: posts.map((post) => post.title || post.slug),
  });
}
