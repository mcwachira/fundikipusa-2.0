
import Link from "next/link";

import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";

// Format database status values for display.
function formatLabel(value: string | null | undefined) {
    if (!value) return "Not available";

    return value
        .replaceAll("_", " ")
        .replace(/\b\w/g, (character) => character.toUpperCase());
}

// Format dates consistently.
function formatDate(value: string | null) {
    if (!value) return "Not available";

    return new Date(value).toLocaleDateString("en-KE", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
}

export default async function NurseDashboardPage() {
    // Only registered nurse accounts can access this dashboard.
    const { user } = await requireRole(["nurse"]);

    const supabase = await createClient();

    // Retrieve the profile belonging to the signed-in nurse.
    const { data: nurse, error } = await supabase
        .from("nurse_profiles")
        .select(`
            id,
            first_name,
            last_name,
            application_status,
            submitted_at,
            reviewed_at,
            approved_at,
            review_notes,
            rejection_reason
        `)
        .eq("user_id", user.id)
        .maybeSingle();

    if (error) {
        throw new Error(`Unable to load your application: ${error.message}`);
    }

    // A nurse account may exist before its application profile is created.
    if (!nurse) {
        return (
            <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="mb-8 space-y-2">
                    <p className="text-sm font-medium text-primary">
                        NURSE PORTAL
                    </p>

                    <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                        Nurse Dashboard
                    </h1>

                    <p className="text-sm text-muted-foreground sm:text-base">
                        Manage your professional profile and application.
                    </p>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Complete Your Nurse Profile</CardTitle>
                        <CardDescription>
                            Your account is ready, but you have not created
                            your nurse application profile yet.
                        </CardDescription>
                    </CardHeader>

                    <CardContent>
                        <p className="text-sm text-muted-foreground">
                            Complete your professional details and qualifications
                            to begin your nurse application.
                        </p>

                        <Link
                            href="/nurse/profile"
                            className="mt-4 inline-flex rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
                        >
                            Create Professional Profile
                        </Link>
                    </CardContent>
                </Card>
            </main>
        );
    }

    // A review note means the administrator has requested corrections.
    const changesRequested = Boolean(nurse.review_notes);

    return (
        <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="mb-8 space-y-2">
                <p className="text-sm font-medium text-primary">
                    NURSE PORTAL
                </p>

                <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                    Welcome, {nurse.first_name}
                </h1>

                <p className="text-sm text-muted-foreground sm:text-base">
                    Manage your professional profile, documents and
                    employment opportunities.
                </p>
            </div>

            {/* Application status and timeline */}
            <div className="grid gap-6 lg:grid-cols-3">
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Application Status</CardTitle>
                        <CardDescription>
                            Your current nurse application progress.
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-4">
                        <div className="flex flex-wrap items-center gap-3">
                            <Badge
                                variant={
                                    nurse.application_status === "approved"
                                        ? "default"
                                        : nurse.application_status === "rejected"
                                            ? "destructive"
                                            : "outline"
                                }
                            >
                                {changesRequested
                                    ? "Changes Requested"
                                    : formatLabel(nurse.application_status)}
                            </Badge>
                        </div>

                        {changesRequested && (
                            <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4">
                                <h3 className="font-medium">
                                    Your application needs attention
                                </h3>

                                <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">
                                    {nurse.review_notes}
                                </p>
                            </div>
                        )}

                        {nurse.application_status === "rejected" &&
                            nurse.rejection_reason && (
                                <div className="rounded-lg border p-4">
                                    <h3 className="font-medium">
                                        Application Feedback
                                    </h3>

                                    <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">
                                        {nurse.rejection_reason}
                                    </p>
                                </div>
                            )}

                        {nurse.application_status === "approved" && (
                            <p className="text-sm text-muted-foreground">
                                Your application has been approved.
                                Your professional profile can now proceed
                                through the platform&apos;s employer access rules.
                            </p>
                        )}

                        {!changesRequested &&
                            nurse.application_status === "submitted" && (
                                <p className="text-sm text-muted-foreground">
                                    Your application has been submitted and
                                    is awaiting administrator review.
                                </p>
                            )}

                        {!changesRequested &&
                            nurse.application_status === "under_review" && (
                                <p className="text-sm text-muted-foreground">
                                    Your application is currently being
                                    reviewed by an administrator.
                                </p>
                            )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Application Timeline</CardTitle>
                    </CardHeader>

                    <CardContent className="space-y-4">
                        <div>
                            <p className="text-sm text-muted-foreground">
                                Submitted
                            </p>

                            <p className="mt-1 text-sm font-medium">
                                {formatDate(nurse.submitted_at)}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground">
                                Last reviewed
                            </p>

                            <p className="mt-1 text-sm font-medium">
                                {formatDate(nurse.reviewed_at)}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground">
                                Approved
                            </p>

                            <p className="mt-1 text-sm font-medium">
                                {formatDate(nurse.approved_at)}
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Professional profile action */}
            <Card className="mt-6">
                <CardHeader>
                    <CardTitle>Professional Profile</CardTitle>
                    <CardDescription>
                        Manage your professional details and qualifications.
                    </CardDescription>
                </CardHeader>

                <CardContent className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <p className="text-sm text-muted-foreground">
                        {changesRequested
                            ? "Update your profile to address the administrator's feedback."
                            : "View and manage your professional information."}
                    </p>

                    <Link
                        href="/nurse/profile"
                        className="inline-flex w-fit items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
                    >
                        {changesRequested ? "Update Profile" : "View Profile"}
                    </Link>
                </CardContent>
            </Card>

            {/* Account information */}
            <Card className="mt-6">
                <CardHeader>
                    <CardTitle>Account Information</CardTitle>
                    <CardDescription>
                        Your registered portal account.
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    <p className="break-all text-sm text-muted-foreground">
                        Signed in as {user.email}
                    </p>

                    <p className="mt-2 text-sm text-muted-foreground">
                        Applicant: {nurse.first_name} {nurse.last_name}
                    </p>
                </CardContent>
            </Card>
        </main>
    );
}
