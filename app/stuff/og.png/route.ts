import { stuffCard } from "@/lib/og-cards";

export const runtime = "nodejs";

export function GET() {
  return stuffCard();
}
