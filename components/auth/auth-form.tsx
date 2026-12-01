
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { createClient } from "@/lib/supabase/client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Alert,
    AlertDescription,
} from "@/components/ui/alert";

// These are the only account types available through public registration.
export type PublicAccountType = "customer" | "employer" | "nurse";

// Admin is supported for login, but never for public registration.
type AuthAccountType = PublicAccountType | "admin";

type AuthFormProps = {
    mode: "login" | "signup";
    accountType?: AuthAccountType;
    checkoutReturn?: string;
};

const accountLabels: Record<AuthAccountType, string> = {
    customer: "Customer",
    employer: "Employer",
    nurse: "Nurse",
    admin: "Administrator",
};

// Send each account type to its appropriate dashboard.
function getAccountDestination(role: AuthAccountType): string {
    switch (role) {
        case "admin":
            return "/admin";

        case "nurse":
            return "/nurse/dashboard";

        case "employer":
            return "/employer/dashboard";

        case "customer":
        default:
            return "/account";
    }
}

// After signup, applicants should complete their relevant profiles.
function getSignupDestination(accountType: PublicAccountType): string {
    switch (accountType) {
        case "employer":
            return "/employer/profile";

        case "nurse":
            return "/nurse/profile";

        case "customer":
        default:
            return "/account";
    }
}

export function AuthForm({
                             mode,
                             accountType = "customer",
                             checkoutReturn,
                         }: AuthFormProps) {
    const router = useRouter();
    const supabase = createClient();

    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const isSignup = mode === "signup";
    const isAdmin = accountType === "admin";
    const accountLabel = accountLabels[accountType];

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setLoading(true);
        setError("");
        setMessage("");

        try {
            // Administrator accounts cannot be created through public registration.
            if (isSignup && isAdmin) {
                throw new Error(
                    "Administrator registration is not available.",
                );
            }

            if (isSignup) {
                // Register the user with their selected public account type.
                // The database trigger securely assigns the corresponding role.
                const { data, error: signUpError } =
                    await supabase.auth.signUp({
                        email: email.trim().toLowerCase(),
                        password,
                        options: {
                            data: {
                                full_name: fullName.trim(),
                                account_type: accountType,
                            },
                            emailRedirectTo:
                                `${window.location.origin}/auth/callback?next=${encodeURIComponent(
                                    getSignupDestination(accountType as PublicAccountType),
                                )}`,
                        },
                    });

                if (signUpError) {
                    throw signUpError;
                }

                // Email confirmation may be required before a session exists.
                if (data.user && !data.session) {
                    setMessage(
                        `Your ${accountLabel.toLowerCase()} account has been created. Please check your email and verify your address before signing in.`,
                    );
                    return;
                }

                // When confirmation is disabled, the user may have a session.
                router.push(
                    getSignupDestination(accountType as PublicAccountType),
                );
                router.refresh();
                return;
            }

            // Authenticate an existing account.
            const { data, error: loginError } =
                await supabase.auth.signInWithPassword({
                    email: email.trim().toLowerCase(),
                    password,
                });

            if (loginError) {
                throw loginError;
            }

            if (!data.user) {
                throw new Error("Unable to retrieve your account.");
            }

            // Retrieve roles from the database, not signup metadata.
            const { data: roleRecords, error: roleError } =
                await supabase
                    .from("user_roles")
                    .select("role")
                    .eq("user_id", data.user.id);

            if (roleError) {
                await supabase.auth.signOut();
                throw new Error(
                    "Unable to verify your account permissions.",
                );
            }

            const roles = (roleRecords ?? []).map(
                (record) => record.role,
            );

            // Prevent an account from using the wrong account-type login page.
            if (!roles.includes(accountType)) {
                await supabase.auth.signOut();

                throw new Error(
                    `This account is not registered as a ${accountLabel.toLowerCase()}. Please use the correct login page.`,
                );
            }

            // Use the actual database role to determine the destination.
            const destination = roles.includes("admin")
                ? getAccountDestination("admin")
                : roles.includes("nurse")
                    ? getAccountDestination("nurse")
                    : roles.includes("employer")
                        ? getAccountDestination("employer")
                        : getAccountDestination("customer");

            router.push(checkoutReturn ?? destination);
            router.refresh();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong. Please try again.",
            );
        } finally {
            setLoading(false);
        }
    }

    const loginPath =
        accountType === "customer"
            ? "/login"
            : `/${accountType}/login`;

    const signupPath =
        accountType === "customer"
            ? "/signup"
            : `/${accountType}/signup`;

    // Admin recovery can be handled through the shared recovery page for now.
    const forgotPasswordPath = "/forgot-password";

    return (
        <main className="flex min-h-screen items-center justify-center px-4 py-12">
            <Card className="w-full max-w-md">
                <CardHeader className="space-y-2 text-center">
                    <CardTitle className="text-2xl">
                        {isSignup
                            ? `Register as a ${accountLabel}`
                            : `${accountLabel} sign in`}
                    </CardTitle>

                    <CardDescription>
                        {isSignup
                            ? `Create your ${accountLabel.toLowerCase()} account to get started with Fundi Kipusa.`
                            : `Sign in to your ${accountLabel.toLowerCase()} account to continue.`}
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {isSignup && (
                            <div className="space-y-2">
                                <Label htmlFor="fullName">
                                    Full name
                                </Label>

                                <Input
                                    id="fullName"
                                    type="text"
                                    autoComplete="name"
                                    placeholder="Your full name"
                                    required
                                    value={fullName}
                                    onChange={(event) =>
                                        setFullName(event.target.value)
                                    }
                                />
                            </div>
                        )}

                        <div className="space-y-2">
                            <Label htmlFor="email">
                                Email address
                            </Label>

                            <Input
                                id="email"
                                type="email"
                                autoComplete="email"
                                placeholder="you@example.com"
                                required
                                value={email}
                                onChange={(event) =>
                                    setEmail(event.target.value)
                                }
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password">
                                Password
                            </Label>

                            <Input
                                id="password"
                                type="password"
                                autoComplete={
                                    isSignup
                                        ? "new-password"
                                        : "current-password"
                                }
                                placeholder="At least 8 characters"
                                minLength={8}
                                required
                                value={password}
                                onChange={(event) =>
                                    setPassword(event.target.value)
                                }
                            />
                        </div>

                        {!isSignup && (
                            <div className="flex justify-end">
                                <Link
                                    href={forgotPasswordPath}
                                    className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                                >
                                    Forgot password?
                                </Link>
                            </div>
                        )}

                        {error && (
                            <Alert variant="destructive">
                                <AlertDescription>
                                    {error}
                                </AlertDescription>
                            </Alert>
                        )}

                        {message && (
                            <Alert>
                                <AlertDescription>
                                    {message}
                                </AlertDescription>
                            </Alert>
                        )}

                        <Button
                            type="submit"
                            className="w-full"
                            disabled={loading}
                        >
                            {loading
                                ? "Please wait..."
                                : isSignup
                                    ? "Create account"
                                    : "Sign in"}
                        </Button>
                    </form>

                    {/* Admins must sign in through the private login page. */}
                    {!isAdmin && (
                        <div className="mt-6 text-center text-sm text-muted-foreground">
                            {isSignup
                                ? "Already have an account?"
                                : "Don't have an account?"}{" "}

                            <Link
                                href={isSignup ? loginPath : signupPath}
                                className="font-medium text-foreground underline-offset-4 hover:underline"
                            >
                                {isSignup ? "Sign in" : "Create account"}
                            </Link>
                        </div>
                    )}
                </CardContent>
            </Card>
        </main>
    );
}
