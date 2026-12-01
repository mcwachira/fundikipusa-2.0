import createMiddleware from "next-intl/middleware";
import { type NextRequest } from "next/server";

import { routing } from "@/i18n/routing";
import { updateSession } from "@/lib/supabase/proxy";

// Handles locale routing for the public website.
const handleI18nRouting = createMiddleware(routing);

// These routes must remain unprefixed.
const unprefixedRoutes = [
    "api",
    "auth",
    "login",
    "signup",
    "forgot-password",
    "reset-password",
    "unauthorized",
    "account",
    "dashboard",
    "admin",
    "employer",
    "nurse",
];

function isUnprefixedRoute(pathname: string) {
    return unprefixedRoutes.some(
        (route) =>
            pathname === `/${route}` || pathname.startsWith(`/${route}/`)
    );
}

export async function proxy(request: NextRequest) {
    // Refresh Supabase authentication before handling locale routing.
    const supabaseResponse = await updateSession(request);

    // Leave authentication, dashboard and API routes unchanged.
    if (isUnprefixedRoute(request.nextUrl.pathname)) {
        return supabaseResponse;
    }

    // Apply /en and /de routing to public website routes.
    const intlResponse = handleI18nRouting(request);

    // Preserve Supabase authentication cookies on the final response.
    for (const cookie of supabaseResponse.cookies.getAll()) {
        intlResponse.cookies.set(cookie);
    }

    // Preserve Supabase headers without overwriting next-intl routing headers.
    supabaseResponse.headers.forEach((value, key) => {
        if (
            !key.toLowerCase().startsWith("x-middleware-") &&
            key.toLowerCase() !== "location" &&
            key.toLowerCase() !== "set-cookie" &&
            !intlResponse.headers.has(key)
        ) {
            intlResponse.headers.set(key, value);
        }
    });

    return intlResponse;
}

export const config = {
    matcher: [
        "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|mp4|webm|mov|m4v|ogg|avi|mkv|mpeg|mpg)$).*)",
    ],
};
