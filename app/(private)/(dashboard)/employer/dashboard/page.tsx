
import { requireRole } from "@/lib/auth/session";

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

export default async function EmployerDashboardPage() {
    // Only registered employer accounts can access this dashboard.
    const { user } = await requireRole(["employer"]);

    return (
        <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="mb-8 space-y-2">
                <p className="text-sm font-medium text-primary">
                    EMPLOYER PORTAL
                </p>

                <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                    Employer Dashboard
                </h1>

                <p className="text-sm text-muted-foreground sm:text-base">
                    Discover qualified nursing professionals and manage your recruitment activities.
                </p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Welcome</CardTitle>
                    <CardDescription>
                        Your employer portal is ready.
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    <p className="break-all text-sm text-muted-foreground">
                        Signed in as {user.email}
                    </p>
                </CardContent>
            </Card>
        </main>
    );
}
