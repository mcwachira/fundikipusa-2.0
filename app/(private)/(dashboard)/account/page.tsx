
import { requireUser } from "@/lib/auth/session";

import { SignOutButton } from "@/components/auth/sign-out-button";

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

import {
    Avatar,
    AvatarFallback,
} from "@/components/ui/avatar";

import { Badge } from "@/components/ui/badge";

import {
    UserRound,
    Mail,
    ShieldCheck,
    CalendarDays,
} from "lucide-react";

export default async function AccountPage() {
    // Require authentication before rendering the account page.
    const { user, roles } = await requireUser();

    // Generate initials from the user's email for the avatar.
    const initials = user.email
        ? user.email.slice(0, 2).toUpperCase()
        : "FK";

    // Format role names for display.
    const formatRole = (role: string) =>
        role.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());

    return (
        <main className="min-h-screen bg-muted/30">
            <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">

                {/* Page heading */}
                <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div className="space-y-2">
                        <p className="text-sm font-medium text-primary">
                            FUNDl KIPUSA
                        </p>

                        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                            My Account
                        </h1>

                        <p className="max-w-xl text-sm text-muted-foreground sm:text-base">
                            Manage your account information and access your Fundi Kipusa services.
                        </p>
                    </div>

                    <div className="flex sm:justify-end">
                        <SignOutButton />
                    </div>
                </div>

                {/* Account overview */}
                <div className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">

                    {/* Profile card */}
                    <Card className="overflow-hidden">
                        <div className="h-1.5 bg-primary" />

                        <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-4">
                            <Avatar className="size-14 border sm:size-16">
                                <AvatarFallback className="bg-primary/10 text-lg font-semibold text-primary">
                                    {initials}
                                </AvatarFallback>
                            </Avatar>

                            <div className="min-w-0 flex-1 space-y-1">
                                <CardTitle className="text-lg sm:text-xl">
                                    Account overview
                                </CardTitle>

                                <CardDescription className="break-all">
                                    {user.email}
                                </CardDescription>
                            </div>
                        </CardHeader>

                        <CardContent>
                            <div className="grid gap-4 border-t pt-5 sm:grid-cols-2">
                                <div className="flex items-start gap-3">
                                    <div className="rounded-lg bg-muted p-2">
                                        <Mail className="size-4 text-muted-foreground" />
                                    </div>

                                    <div className="min-w-0">
                                        <p className="text-xs text-muted-foreground">
                                            Email address
                                        </p>
                                        <p className="break-all text-sm font-medium">
                                            {user.email}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="rounded-lg bg-muted p-2">
                                        <ShieldCheck className="size-4 text-muted-foreground" />
                                    </div>

                                    <div>
                                        <p className="text-xs text-muted-foreground">
                                            Account status
                                        </p>
                                        <div className="mt-1 flex items-center gap-2">
                                            <span className="size-2 rounded-full bg-green-500" />
                                            <p className="text-sm font-medium">
                                                Authenticated
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Roles card */}
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div className="space-y-1">
                                    <CardTitle className="text-base">
                                        Your permissions
                                    </CardTitle>

                                    <CardDescription>
                                        Roles assigned to your account.
                                    </CardDescription>
                                </div>

                                <div className="rounded-lg bg-muted p-2">
                                    <UserRound className="size-5 text-muted-foreground" />
                                </div>
                            </div>
                        </CardHeader>

                        <CardContent>
                            {roles.length > 0 ? (
                                <div className="flex flex-wrap gap-2">
                                    {roles.map((role) => (
                                        <Badge
                                            key={role}
                                            variant="secondary"
                                            className="px-3 py-1 capitalize"
                                        >
                                            {formatRole(role)}
                                        </Badge>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-muted-foreground">
                                    No roles have been assigned to your account.
                                </p>
                            )}

                            <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
                                Your assigned roles determine which Fundi Kipusa services and dashboards you can access.
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Account details */}
                <Card className="mt-6">
                    <CardHeader>
                        <CardTitle className="text-base">
                            Account details
                        </CardTitle>

                        <CardDescription>
                            Basic information associated with your account.
                        </CardDescription>
                    </CardHeader>

                    <CardContent>
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-3">
                                <div className="rounded-lg bg-muted p-2.5">
                                    <CalendarDays className="size-5 text-muted-foreground" />
                                </div>

                                <div>
                                    <p className="text-sm font-medium">
                                        Account created
                                    </p>

                                    <p className="text-sm text-muted-foreground">
                                        {user.created_at
                                            ? new Date(user.created_at).toLocaleDateString(
                                                "en-KE",
                                                {
                                                    day: "numeric",
                                                    month: "long",
                                                    year: "numeric",
                                                },
                                            )
                                            : "Not available"}
                                    </p>
                                </div>
                            </div>

                            <div className="text-sm text-muted-foreground">
                                User ID:{" "}
                                <span className="break-all font-mono text-xs">
                  {user.id}
                </span>
                            </div>
                        </div>
                    </CardContent>
                </Card>

            </div>
        </main>
    );
}
