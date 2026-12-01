
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/session";

export default async function DashboardRedirectPage() {
    // Retrieve the authenticated user's assigned roles.
    const { roles } = await requireUser();

    // Administrators take priority if a user has multiple roles.
    if (roles.includes("admin")) {
        redirect("/admin");
    }

    if (roles.includes("nurse")) {
        redirect("/nurse/dashboard");
    }

    if (roles.includes("employer")) {
        redirect("/employer/dashboard");
    }

    // Customers and other authenticated users go to their account.
    redirect("/account");
}
