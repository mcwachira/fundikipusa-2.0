"use client"
import {useState} from "react"
import {useRouter} from "next/navigation"
import {createClient} from "@/lib/supabase/client"


import { Button } from "@/components/ui/button";

export function SignOutButton(){
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    async function handleSignOut(){
        setLoading(true)

        const supabase = createClient();

      // End the current Supabase session and clear its authentication cookies.
    const { error } = await supabase.auth.signOut();

    if (error) {
        console.error("Sign-out failed:", error.message);
        setLoading(false);
        return;
    }

    // Return the user to login and refresh server-rendered content.
    router.replace("/login");
    router.refresh();
}
    return (
        <Button
            variant="outline"
            onClick={handleSignOut}
            disabled={loading}
        >
            {loading ? "Signing out..." : "Sign out"}
        </Button>
    );
}