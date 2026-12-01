
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Refreshes Supabase authentication tokens and synchronizes cookies
// between the incoming request and outgoing response.
export async function updateSession(request: NextRequest) {
    let supabaseResponse = NextResponse.next({
        request,
    });

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabasePublishableKey =
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    if (!supabaseUrl || !supabasePublishableKey) {
        throw new Error(
            "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"
        );
    }

    const supabase = createServerClient(
        supabaseUrl,
        supabasePublishableKey,
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll();
                },

                setAll(cookiesToSet, headers) {
                    // Update the incoming request cookies so subsequent middleware
                    // and server components receive the refreshed authentication state.
                    cookiesToSet.forEach(({ name, value }) => {
                        request.cookies.set(name, value);
                    });

                    // Create the response using the updated request cookies.
                    supabaseResponse = NextResponse.next({
                        request,
                    });

                    // Forward refreshed cookies to the browser, preserving their options.
                    cookiesToSet.forEach(({ name, value, options }) => {
                        supabaseResponse.cookies.set(name, value, options);
                    });

                    // Preserve headers supplied by Supabase SSR.
                    Object.entries(headers).forEach(([key, value]) => {
                        supabaseResponse.headers.set(key, value);
                    });
                },
            },
        }
    );

    // Verify the session and refresh expired authentication tokens.
    // Do not replace this with getSession().
    await supabase.auth.getClaims();

    return supabaseResponse;
}
