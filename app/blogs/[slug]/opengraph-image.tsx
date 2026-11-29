import { getAllBlogs } from "@/lib/getBlogs";
import { ogContentType, ogImageSize, renderOgCard } from "@/lib/og-image";

export const runtime = "nodejs";
export const size = ogImageSize;
export const contentType = ogContentType;

type SlugParams = Promise<{ slug: string }> | { slug: string };

async function slugFrom(params: SlugParams) {
  const resolved = await params;
  return resolved.slug;
}

export async function generateImageMetadata({ params }: { params: SlugParams }) {
  const slug = await slugFrom(params);
  const post = getAllBlogs().find((blog) => blog.slug === slug);
  return [
    {
      id: "card",
      alt: (post?.title || "writing").toLowerCase(),
      size: ogImageSize,
      contentType: ogContentType,
    },
  ];
}

export default async function Image({ params }: { params: SlugParams }) {
  const slug = await slugFrom(params);
  const post = getAllBlogs().find((blog) => blog.slug === slug);

  if (!post) {
    return renderOgCard({
      label: "blog",
      title: "writing",
    });
  }

  const tags = (post.tags ?? []).filter((tag) => typeof tag === "string").slice(0, 3);

  return renderOgCard({
    label: "writing",
    title: post.title || slug,
    note: tags.join(" · "),
    footer: post.date || "",
  });
}
