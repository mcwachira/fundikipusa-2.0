
import {
    Activity,
    BriefcaseBusiness,
    ClipboardList,
    Heart,
    MessageSquare,
    Package,
    Users,
    UserRound,
} from "lucide-react";

import { requireRole } from "@/lib/auth/session";
import type { Database } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

// Defines the valid table names from the generated Supabase database types.
type TableName = keyof Database["public"]["Tables"];

// Defines the information displayed in each dashboard statistic.
type DashboardStat = {
    title: string;
    value: number;
    description: string;
    icon: React.ElementType;
};

// Fetch the exact row count without downloading the actual rows.
async function getTableCount(table: TableName): Promise<number> {
    const supabase = await createClient();

    const { count, error } = await supabase
        .from(table)
        .select("*", { count: "exact", head: true });

    if (error) {
        throw new Error(
            `Unable to load ${table} statistics: ${error.message}`,
        );
    }

    return count ?? 0;
}

// Main Admin Dashboard.
export default async function AdminDashboardPage() {
    // Only administrators can access this page.
    await requireRole(["admin"]);

    // Load all dashboard statistics concurrently.
    const [
        users,
        nurses,
        employers,
        products,
        orders,
        donations,
        enquiries,
    ] = await Promise.all([
        getTableCount("profiles"),
        getTableCount("nurse_profiles"),
        getTableCount("employer_profiles"),
        getTableCount("products"),
        getTableCount("orders"),
        getTableCount("donations"),
        getTableCount("contact_messages"),
    ]);

    const stats: DashboardStat[] = [
        {
            title: "Registered Users",
            value: users,
            description: "All registered accounts",
            icon: Users,
        },
        {
            title: "Nurse Profiles",
            value: nurses,
            description: "Nurse portal profiles",
            icon: UserRound,
        },
        {
            title: "Employers",
            value: employers,
            description: "Employer registrations",
            icon: BriefcaseBusiness,
        },
        {
            title: "Products",
            value: products,
            description: "Shop catalogue",
            icon: Package,
        },
        {
            title: "Orders",
            value: orders,
            description: "Recorded shop orders",
            icon: ClipboardList,
        },
        {
            title: "Donations",
            value: donations,
            description: "Donation records",
            icon: Heart,
        },
        {
            title: "Contact Enquiries",
            value: enquiries,
            description: "Messages received",
            icon: MessageSquare,
        },
    ];

    return (
        <div className="space-y-8">
            {/* Dashboard heading */}
            <div>
                <p className="text-sm font-medium text-muted-foreground">
                    Administration
                </p>

                <h1 className="mt-1 text-2xl font-bold tracking-tight">
                    Dashboard Overview
                </h1>

                <p className="mt-2 text-sm text-muted-foreground">
                    Monitor and manage the Fundi Kipusa platform from one place.
                </p>
            </div>

            {/* Platform statistics */}
            <section>
                <div className="mb-4">
                    <h2 className="text-lg font-semibold">
                        Platform Statistics
                    </h2>

                    <p className="text-sm text-muted-foreground">
                        Current records across the platform.
                    </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {stats.map((stat) => {
                        const Icon = stat.icon;

                        return (
                            <Card key={stat.title}>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">
                                        {stat.title}
                                    </CardTitle>

                                    <Icon className="size-4 text-muted-foreground" />
                                </CardHeader>

                                <CardContent>
                                    <div className="text-2xl font-bold tabular-nums">
                                        {stat.value.toLocaleString()}
                                    </div>

                                    <p className="mt-1 text-xs text-muted-foreground">
                                        {stat.description}
                                    </p>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            </section>

            {/* Platform management introduction */}
            <section>
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <Activity className="size-5 text-muted-foreground" />

                            <CardTitle>
                                Platform Management
                            </CardTitle>
                        </div>
                    </CardHeader>

                    <CardContent>
                        <p className="text-sm leading-6 text-muted-foreground">
                            Use the administration workspace to manage registered
                            users, nurse applications, employers, shop products,
                            orders, donations and contact enquiries.
                        </p>

                        <p className="mt-3 text-sm text-muted-foreground">
                            Management sections will be added progressively as we
                            implement each administration module.
                        </p>
                    </CardContent>
                </Card>
            </section>
        </div>
    );
}
