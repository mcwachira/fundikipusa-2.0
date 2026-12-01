import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { notFound } from "next/navigation";

import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

import { reviewEmployerApplication } from "./actions";

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";


type EmployerReviewPageProps = {
    params:Promise<{
        id:string
    }>;


}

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

function formatDate(value: string | null) {
    if (!value) return "Not available";

    return new Intl.DateTimeFormat("en", {
        dateStyle: "medium",
        timeStyle: "short",
    }).format(new Date(value));
}

function Detail({
                    label,
                    value,
                }: {
    label: string;
    value: string | null;
}) {
    return (
        <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">
                {label}
            </p>
            <p className="text-sm wrap-break-word">
                {value?.trim() || "Not provided"}
            </p>
        </div>
    );
}

export default async function AdminEmployerReviewPage({
    params}:EmployerReviewPageProps){


    // Only administrators may review employer applications.
    await requireRole(["admin"]);

    const { id } = await params;

    const uuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (!uuidRegex.test(id)) {
        notFound();
    }

    const supabase = await createClient();
    // Fetch the selected employer application.
    const { data: employer, error } = await supabase
        .from("employer_profiles")
        .select(`
            id,
            user_id,
            company_name,
            contact_person,
            email,
            phone,
            registration_number,
            organization_type,
            industry,
            country,
            county,
            town,
            website,
            company_description,
            verification_status,
            verified_at,
            verified_by,
            rejection_reason,
            created_at,
            updated_at
        `)
        .eq("id", id)
        .maybeSingle();

    if (error) {
        throw new Error("Unable to load the employer application.");
    }

    if (!employer) {
        notFound();
    }

    const canReview = ["pending", "under_review"].includes(
        employer.verification_status,
    );
    return (
        <div className="mx-auto w-full max-w-5xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <Link
                        href="/admin/employers"
                        className="text-sm text-muted-foreground hover:text-foreground"
                    >
                        Back to Employer Applications
                    </Link>

                    <h1 className="mt-2 text-2xl font-semibold tracking-tight">
                        {employer.company_name}
                    </h1>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Employer application review
                    </p>
                </div>

                <Badge
                    variant={getStatusVariant(employer.verification_status)}
                >
                    {formatStatus(employer.verification_status)}
                </Badge>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Application Information</CardTitle>
                    <CardDescription>
                        Company registration and contact details.
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        <Detail
                            label="Company Name"
                            value={employer.company_name}
                        />

                        <Detail
                            label="Contact Person"
                            value={employer.contact_person}
                        />

                        <Detail
                            label="Business Email"
                            value={employer.email}
                        />

                        <Detail
                            label="Phone Number"
                            value={employer.phone}
                        />

                        <Detail
                            label="Registration Number"
                            value={employer.registration_number}
                        />

                        <Detail
                            label="Organisation Type"
                            value={employer.organization_type}
                        />

                        <Detail
                            label="Industry"
                            value={employer.industry}
                        />

                        <Detail
                            label="Country"
                            value={employer.country}
                        />

                        <Detail
                            label="County / State"
                            value={employer.county}
                        />

                        <Detail
                            label="Town / City"
                            value={employer.town}
                        />

                        <div className="sm:col-span-2 lg:col-span-3">
                            <Detail
                                label="Company Website"
                                value={employer.website}
                            />
                        </div>
                    </div>

                    <div className="mt-6 border-t pt-6">
                        <Detail
                            label="Company Description"
                            value={employer.company_description}
                        />
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Application Timeline</CardTitle>
                    <CardDescription>
                        Employer submission and verification history.
                    </CardDescription>
                </CardHeader>

                <CardContent className="grid gap-5 sm:grid-cols-2">
                    <Detail
                        label="Application Submitted"
                        value={formatDate(employer.created_at)}
                    />

                    <Detail
                        label="Last Updated"
                        value={formatDate(employer.updated_at)}
                    />

                    <Detail
                        label="Verified At"
                        value={formatDate(employer.verified_at)}
                    />

                    <Detail
                        label="Verified By (User ID)"
                        value={employer.verified_by}
                    />
                </CardContent>
            </Card>

            {employer.rejection_reason && (
                <Card>
                    <CardHeader>
                        <CardTitle>Previous Rejection Feedback</CardTitle>
                    </CardHeader>

                    <CardContent>
                        <p className="text-sm text-muted-foreground">
                            {employer.rejection_reason}
                        </p>
                    </CardContent>
                </Card>
            )}

            {canReview ? (
                <Card>
                    <CardHeader>
                        <CardTitle>Review Application</CardTitle>
                        <CardDescription>
                            Choose an action for this employer application.
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-6">
                        {employer.verification_status === "pending" && (
                            <form action={reviewEmployerApplication}>
                                <Input
                                    type="hidden"
                                    name="employerProfileId"
                                    value={employer.id}
                                />

                                <Input
                                    type="hidden"
                                    name="decision"
                                    value="start_review"
                                />

                                <Button
                                    type="submit"
                                    className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-accent"
                                >
                                    Start Review
                                </Button>
                            </form>
                        )}

                        <div className="grid gap-4 sm:grid-cols-2">
                            <form
                                action={reviewEmployerApplication}
                                className="space-y-3 rounded-lg border p-4"
                            >
                                <Input
                                    type="hidden"
                                    name="employerProfileId"
                                    value={employer.id}
                                />

                                <Input
                                    type="hidden"
                                    name="decision"
                                    value="approve"
                                />

                                <div>
                                    <h3 className="font-medium">
                                        Approve Employer
                                    </h3>

                                    <p className="mt-1 text-sm text-muted-foreground">
                                        Verify this organisation and allow
                                        access to eligible employer features.
                                    </p>
                                </div>

                                <Button
                                    type="submit"
                                    className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
                                >
                                    Approve Application
                                </Button>
                            </form>

                            <form
                                action={reviewEmployerApplication}
                                className="space-y-3 rounded-lg border p-4"
                            >
                                <Input
                                    type="hidden"
                                    name="employerProfileId"
                                    value={employer.id}
                                />

                                <Input
                                    type="hidden"
                                    name="decision"
                                    value="reject"
                                />

                                <div>
                                    <h3 className="font-medium">
                                        Reject Application
                                    </h3>

                                    <p className="mt-1 text-sm text-muted-foreground">
                                        Provide clear feedback explaining why
                                        this application cannot be approved.
                                    </p>
                                </div>

                                <Textarea
                                    name="reason"
                                    required
                                    minLength={5}
                                    maxLength={2000}
                                    rows={4}
                                    placeholder="Explain the reason for rejection..."
                                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                />

                                <Button
                                    type="submit"
                                    className="rounded-md bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground hover:opacity-90"
                                >
                                    Reject Application
                                </Button>
                            </form>
                        </div>
                    </CardContent>
                </Card>
            ) : (
                <Card>
                    <CardHeader>
                        <CardTitle>Review Completed or Suspended</CardTitle>
                        <CardDescription>
                            This application is not currently eligible for
                            another review decision through this workflow.
                        </CardDescription>
                    </CardHeader>
                </Card>
            )}
        </div>
    );
}
