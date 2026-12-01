import Link from "next/link";
import { requireUser } from "@/lib/auth/session";

//Shared navigation item type

type NavigationItem ={
    label:string;
    href:string;
}
// Returns navigation links based on the user's assigned roles.

function getNavigation(roles:string[]):NavigationItem[]{

    const items:NavigationItem[] = [];


    if (roles.includes("admin")) {
        items.push(
            {
                label: "Administration",
                href: "/admin",
            },
            {
                label: "Shop Products",
                href: "/admin/shop/products",
            },
            { label: "Shop Categories / Kategorien", href: "/admin/shop/categories" },
            { label: "Shop Inventory / Bestand", href: "/admin/shop/inventory" },
            {
                label: "Nurse Applications",
                href: "/admin/nurses",
            },
        );
    }

    if (roles.includes("nurse")) {
        items.push({
            label: "Nurse Dashboard",
            href: "/nurse/dashboard",
        });
    }

    if (roles.includes("employer")) {
        items.push({
            label: "Employer Dashboard",
            href: "/employer/dashboard",
        });
    }

    items.push({
        label: "My Account",
        href: "/account",
    });

    return items;

}

// Provides a consistent layout for all protected dashboard pages.
export default async function DashboardLayout({
    children,

                                              }:Readonly<{children:React.ReactNode}>){

    const {user, roles} = await requireUser()


    const navigation = getNavigation(roles);

    const primaryRole = roles.includes("admin")
        ? "Administrator"
        : roles.includes("nurse")
            ? "Nurse"
            : roles.includes("employer")
                ? "Employer"
                : "Customer";

    return (
        <div className="min-h-screen bg-muted/30">
            <div className="flex min-h-screen">
                {/* Desktop sidebar */}
                <aside className="hidden w-64 shrink-0 border-r bg-background md:flex md:flex-col">
                    <div className="border-b px-6 py-5">
                        <Link
                            href="/dashboard"
                            className="text-xl font-bold tracking-tight"
                        >
                            Fundi Kipusa
                        </Link>

                        <p className="mt-1 text-xs text-muted-foreground">
                            Dashboard
                        </p>
                    </div>

                    <nav className="flex-1 space-y-1 p-4">
                        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                            Workspace
                        </p>

                        {navigation.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className="block rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                            >
                                {item.label}
                            </Link>
                        ))}
                    </nav>

                    <div className="border-t p-4">
                        <p className="truncate text-sm font-medium">
                            {user.email}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                            {primaryRole}
                        </p>
                    </div>
                </aside>

                {/* Main dashboard area */}
                <div className="flex min-w-0 flex-1 flex-col">
                    <header className="border-b bg-background">
                        <div className="flex min-h-16 items-center justify-between gap-4 px-4 py-3 md:px-8">
                            <div>
                                <p className="font-semibold">Fundi Kipusa</p>
                                <p className="text-xs text-muted-foreground">
                                    {primaryRole} workspace
                                </p>
                            </div>

                            <Link
                                href="/account"
                                className="text-sm font-medium text-muted-foreground hover:text-foreground"
                            >
                                My Account
                            </Link>
                        </div>

                        {/* Mobile navigation */}
                        <nav className="flex gap-2 overflow-x-auto border-t px-4 py-3 md:hidden">
                            {navigation.map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className="shrink-0 rounded-md bg-muted px-3 py-2 text-sm font-medium"
                                >
                                    {item.label}
                                </Link>
                            ))}
                        </nav>
                    </header>

                    <main className="flex-1 p-4 md:p-8">
                        <div className="mx-auto w-full max-w-7xl">
                            {children}
                        </div>
                    </main>
                </div>
            </div>
        </div>
    );
}
