import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
    // Note: For real production, you should verify the Firebase ID Token via a cookie
    // But for this refactor, we can handle some basic redirects and rely on client-side protection + server action validation

    const authSession = request.cookies.get("__session"); // Firebase Hosting uses this cookie name
    const { pathname } = request.nextUrl;

    // Let public assets and auth-related items pass
    if (
        pathname.includes("_next") ||
        pathname.includes("api/auth") ||
        pathname === "/" ||
        pathname === "/login"
    ) {
        return NextResponse.next();
    }

    // Basic check: if no session cookie, redirect to login (if we implement session cookies)
    // For now, since user-based auth is client-side in many Firebase apps, 
    // we'll rely on the App Router's client-side checks and Server Action validation.

    return NextResponse.next();
}

export const config = {
    matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
