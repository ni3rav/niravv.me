import { blogCard } from "@/lib/og-cards";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  return blogCard(slug);
}
