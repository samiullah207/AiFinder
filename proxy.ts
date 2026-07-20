import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  const accessToken = request.cookies.get("sb-access-token")?.value;
  const url = request.nextUrl.clone();

  if (url.pathname.startsWith("/dashboard")) {
    if (!accessToken) {
      url.pathname = "/login";
      return NextResponse.redirect(url);
    }
  }

  if (url.pathname === "/login" || url.pathname === "/signup") {
    if (accessToken) {
      url.pathname = "/dashboard";
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/signup"],
};
