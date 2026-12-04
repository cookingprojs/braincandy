import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * A first visit to the home page shows the landing page once. Opening the app from there
 * sets a cookie, so the home page opens the app from then on. Only the home page is matched.
 */
export function proxy(request: NextRequest) {
  if (request.cookies.has("bc_welcomed")) return NextResponse.next();
  if (request.method !== "GET" || !request.headers.get("accept")?.includes("text/html")) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = "/welcome";
  return NextResponse.redirect(url, 307);
}

export const config = {
  matcher: "/",
};
