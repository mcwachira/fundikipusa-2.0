import Link  from "next/link"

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

function formatStatus(status: string) {
    return status
        .replaceAll("_", " ")
        .replace(/\b\w/g, (character) => character.toUpperCase());
}

function getStatusVariant(status: string) {
    switch (status) {
        case "verified":
            return "default";
        case "rejected":
        case "suspended":
            return "destructive";
        case "under_review":
            return "secondary";
        default:
            return "outline";
    }
}

function formatDate(value: string) {
    return new Intl.DateTimeFormat("en", {
        day: "numeric",
        month: "short",
        year: "numeric",
    }).format(new Date(value));
}


export default async function AdminEmployersPage() {
    // Only administrators can access employer applications.
    await requireRole(["admin"]);

    const supabase = await createClient();

    const { data: employers, error } = await supabase
        .from("employer_profiles")
        .select(`
            id,
            company_name,
            contact_person,
            email,
            industry,
            country,
            county,
            town,
            verification_status,
            created_at
        `)
        .order("created_at", { ascending: false });

    if (error) {
        throw new Error("Unable to load employer applications.");
    }

    const applications = employers ?? [];

    const pendingCount = applications.filter(
        (employer) => employer.verification_status === "pending",
    ).length;

    const reviewCount = applications.filter(
        (employer) => employer.verification_status === "under_review",
    ).length;

    const verifiedCount = applications.filter(
        (employer) => employer.verification_status === "verified",
    ).length;

    const rejectedCount = applications.filter(
        (employer) => employer.verification_status === "rejected",
    ).length;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight">
                    Employer Applications
                </h1>

                <p className="mt-1 text-sm text-muted-foreground">
                    Review and manage organisations requesting access to
                    the candidate marketplace.
                </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Card>
                    <CardHeader className="pb-2">
                        <CardDescription>Pending</CardDescription>
                        <CardTitle className="text-2xl">
                            {pendingCount}
                        </CardTitle>
                    </CardHeader>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardDescription>Under Review</CardDescription>
                        <CardTitle className="text-2xl">
                            {reviewCount}
                        </CardTitle>
                    </CardHeader>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardDescription>Verified</CardDescription>
                        <CardTitle className="text-2xl">
                            {verifiedCount}
                        </CardTitle>
                    </CardHeader>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardDescription>Rejected</CardDescription>
                        <CardTitle className="text-2xl">
                            {rejectedCount}
                        </CardTitle>
                    </CardHeader>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>All Applications</CardTitle>
                    <CardDescription>
                        {applications.length} employer application
                        {applications.length === 1 ? "" : "s"} received.
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    {applications.length === 0 ? (
                        <div className="rounded-lg border border-dashed p-8 text-center">
                            <p className="font-medium">
                                No employer applications yet
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                New company registrations will appear here.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {applications.map((employer) => (
                                <div
                                    key={employer.id}
                                    className="flex flex-col justify-between gap-4 rounded-lg border p-4 sm:flex-row sm:items-center"
                                >
                                    <div className="min-w-0 space-y-2">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h2 className="font-semibold">
                                                {employer.company_name}
                                            </h2>

                                            <Badge
                                                variant={getStatusVariant(
                                                    employer.verification_status,
                                                )}
                                            >
                                                {formatStatus(
                                                    employer.verification_status,
                                                )}
                                            </Badge>
                                        </div>

                                        <div className="space-y-1 text-sm text-muted-foreground">
                                            <p>
                                                Contact: {employer.contact_person}
                                            </p>

                                            <p>{employer.email}</p>

                                            <p>
                                                {[employer.town, employer.county, employer.country]
                                                    .filter(Boolean)
                                                    .join(", ") || "Location not provided"}
                                            </p>

                                            {employer.industry && (
                                                <p>
                                                    Industry: {employer.industry}
                                                </p>
                                            )}

                                            <p>
                                                Submitted: {formatDate(employer.created_at)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="shrink-0">
                                        <Link
                                            href={`/admin/employers/${employer.id}`}
                                            className="inline-flex items-center justify-center rounded-md border px-4 py-2 text-sm font-medium hover:bg-accent"
                                        >
                                            Review Application
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}