import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const mapped = request.nextUrl.pathname.replace(
    /\/(?:opengraph-image|twitter-image)(?:\/[^/]+)?$/,
    "/og.png",
  );

  if (mapped === request.nextUrl.pathname) {
    return NextResponse.next();
  }

  const url = request.nextUrl.clone();
  url.pathname = mapped;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: [
    "/opengraph-image",
    "/twitter-image",
    "/:path*/opengraph-image",
    "/:path*/opengraph-image/:id",
    "/:path*/twitter-image",
    "/:path*/twitter-image/:id",
  ],
};
