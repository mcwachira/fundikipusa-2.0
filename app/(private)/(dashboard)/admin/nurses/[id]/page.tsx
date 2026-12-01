import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";

import Link from "next/link";
import { notFound } from "next/navigation";
import {
    ArrowLeft,
    CalendarDays,
    FileText,
    MapPin,
    ShieldCheck,
    UserRound,
} from "lucide-react";

import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

import {
    reviewNurseApplication,
    reviewNurseDocument,
} from "./actions";

// Format database values for display.
function formatLabel(value: string | null | undefined) {
    if (!value) return "Not provided";

    return value
        .replaceAll("_", " ")
        .replace(/\b\w/g, (character) => character.toUpperCase());
}

// Format file sizes into readable units.
function formatFileSize(bytes: number | null) {
    if (bytes === null) return "Size unavailable";

    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// Format dates consistently for the review page.
function formatDate(value: string | null) {
    if (!value) return "Not available";

    return new Date(value).toLocaleDateString("en-KE", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
}

export default async function NurseApplicationReviewPage({
                                                             params,
                                                         }: {
    params: Promise<{ id: string }>;
}) {
    // Only administrators can review nurse applications and documents.
    await requireRole(["admin"]);

    const { id } = await params;
    const supabase = await createClient();

    // Retrieve the nurse's professional application.
    const { data: nurse, error: nurseError } = await supabase
        .from("nurse_profiles")
        .select("*")
        .eq("id", id)
        .maybeSingle();

    if (nurseError) {
        throw new Error(
            `Unable to load nurse application: ${nurseError.message}`,
        );
    }

    if (!nurse) {
        notFound();
    }

    // Retrieve documents belonging to this application.
    const { data: documents, error: documentsError } = await supabase
        .from("nurse_documents")
        .select(`
            id,
            document_type,
            file_name,
            storage_path,
            mime_type,
            file_size,
            description,
            verification_status,
            verification_notes,
            created_at
        `)
        .eq("nurse_profile_id", nurse.id)
        .order("created_at", { ascending: false });

    if (documentsError) {
        throw new Error(
            `Unable to load nurse documents: ${documentsError.message}`,
        );
    }

    // Generate short-lived URLs for administrator document review.
    const documentsWithUrls = await Promise.all(
        (documents ?? []).map(async (document) => {
            const bucket =
                document.document_type === "interview_video"
                    ? "nurse-interview-videos"
                    : "nurse-private-documents";

            const { data, error } = await supabase.storage
                .from(bucket)
                .createSignedUrl(document.storage_path, 300);

            return {
                ...document,
                signedUrl: error ? null : data.signedUrl,
            };
        }),
    );

    const qualifications = Array.isArray(nurse.qualifications)
        ? nurse.qualifications
        : [];

    // Only submitted and under-review applications can receive decisions.
    const canReview = ["submitted", "under_review"].includes(
        nurse.application_status,
    );

    return (
        <div className="space-y-8">
            {/* Back navigation */}
            <Link
                href="/admin/nurses"
                className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
            >
                <ArrowLeft className="size-4" />
                Back to nurse applications
            </Link>

            {/* Application heading */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                    <p className="text-sm font-medium text-muted-foreground">
                        Administration / Nurse Applications
                    </p>

                    <h1 className="mt-1 text-2xl font-bold tracking-tight">
                        {nurse.first_name} {nurse.last_name}
                    </h1>

                    <p className="mt-2 text-sm text-muted-foreground">
                        Review the applicant&apos;s professional information and
                        submitted documents.
                    </p>
                </div>

                <Badge variant="outline">
                    {formatLabel(nurse.application_status)}
                </Badge>
            </div>

            {/* Applicant overview */}
            <div className="grid gap-6 lg:grid-cols-3">
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <UserRound className="size-5" />
                            Personal Information
                        </CardTitle>
                    </CardHeader>

                    <CardContent className="grid gap-5 sm:grid-cols-2">
                        <div>
                            <p className="text-sm text-muted-foreground">
                                Full name
                            </p>
                            <p className="mt-1 font-medium">
                                {nurse.first_name} {nurse.last_name}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground">
                                Email
                            </p>
                            <p className="mt-1 font-medium">
                                {nurse.email || "Not provided"}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground">
                                Phone
                            </p>
                            <p className="mt-1 font-medium">
                                {nurse.phone || "Not provided"}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground">
                                Location
                            </p>
                            <p className="mt-1 flex items-center gap-1 font-medium">
                                <MapPin className="size-4 text-muted-foreground" />
                                {[nurse.town, nurse.county, nurse.country]
                                    .filter(Boolean)
                                    .join(", ") || "Not provided"}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <CalendarDays className="size-5" />
                            Application Timeline
                        </CardTitle>
                    </CardHeader>

                    <CardContent className="space-y-4">
                        <div>
                            <p className="text-sm text-muted-foreground">
                                Registered
                            </p>
                            <p className="mt-1 text-sm font-medium">
                                {formatDate(nurse.created_at)}
                            </p>
                        </div>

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
                                Approved
                            </p>
                            <p className="mt-1 text-sm font-medium">
                                {formatDate(nurse.approved_at)}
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
                    </CardContent>
                </Card>
            </div>

            {/* Professional information */}
            <Card>
                <CardHeader>
                    <CardTitle>Professional Information</CardTitle>
                </CardHeader>

                <CardContent className="grid gap-5 sm:grid-cols-2">
                    <div>
                        <p className="text-sm text-muted-foreground">
                            Professional title
                        </p>
                        <p className="mt-1 font-medium">
                            {nurse.professional_title || "Not provided"}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-muted-foreground">
                            Specialization
                        </p>
                        <p className="mt-1 font-medium">
                            {nurse.specialization || "Not provided"}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-muted-foreground">
                            Registration number
                        </p>
                        <p className="mt-1 font-medium">
                            {nurse.registration_number || "Not provided"}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-muted-foreground">
                            Licensing body
                        </p>
                        <p className="mt-1 font-medium">
                            {nurse.licensing_body || "Not provided"}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-muted-foreground">
                            Years of experience
                        </p>
                        <p className="mt-1 font-medium">
                            {nurse.years_experience ?? "Not provided"}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-muted-foreground">
                            Availability
                        </p>
                        <p className="mt-1 font-medium">
                            {formatLabel(nurse.availability)}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-muted-foreground">
                            Employment preference
                        </p>
                        <p className="mt-1 font-medium">
                            {formatLabel(nurse.employment_preference)}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-muted-foreground">
                            Profile visibility
                        </p>
                        <p className="mt-1 font-medium">
                            {formatLabel(nurse.profile_visibility)}
                        </p>
                    </div>
                </CardContent>
            </Card>

            {/* Professional summary */}
            <Card>
                <CardHeader>
                    <CardTitle>Professional Summary</CardTitle>
                </CardHeader>

                <CardContent>
                    <p className="whitespace-pre-wrap text-sm leading-7 text-muted-foreground">
                        {nurse.professional_summary ||
                            "No professional summary provided."}
                    </p>
                </CardContent>
            </Card>

            {/* Qualifications */}
            <Card>
                <CardHeader>
                    <CardTitle>Qualifications</CardTitle>
                </CardHeader>

                <CardContent>
                    {qualifications.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            No qualifications have been added.
                        </p>
                    ) : (
                        <ul className="list-inside list-disc space-y-2 text-sm">
                            {qualifications.map(
                                (qualification: unknown, index: number) => (
                                    <li key={index}>
                                        {typeof qualification === "string"
                                            ? qualification
                                            : JSON.stringify(qualification)}
                                    </li>
                                ),
                            )}
                        </ul>
                    )}
                </CardContent>
            </Card>

            {/* Private documents and verification controls */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <FileText className="size-5" />
                        Submitted Documents
                    </CardTitle>

                    <p className="text-sm text-muted-foreground">
                        Review uploaded files and verify their authenticity
                        and completeness.
                    </p>
                </CardHeader>

                <CardContent>
                    {documentsWithUrls.length === 0 ? (
                        <p className="py-6 text-center text-sm text-muted-foreground">
                            No documents have been uploaded.
                        </p>
                    ) : (
                        <div className="space-y-5">
                            {documentsWithUrls.map((document) => (
                                <div
                                    key={document.id}
                                    className="space-y-4 rounded-lg border p-4"
                                >
                                    {/* Document information */}
                                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                                        <div className="flex min-w-0 items-start gap-3">
                                            <FileText className="mt-1 size-5 shrink-0 text-muted-foreground" />

                                            <div className="min-w-0 space-y-1">
                                                <p className="break-all text-sm font-medium">
                                                    {document.file_name}
                                                </p>

                                                <p className="text-xs text-muted-foreground">
                                                    {formatLabel(document.document_type)}
                                                    {" · "}
                                                    {formatFileSize(document.file_size)}
                                                </p>

                                                <p className="text-xs text-muted-foreground">
                                                    Uploaded{" "}
                                                    {formatDate(document.created_at)}
                                                </p>

                                                {document.description && (
                                                    <p className="text-xs text-muted-foreground">
                                                        {document.description}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-3">
                                            <Badge variant="outline">
                                                {formatLabel(
                                                    document.verification_status,
                                                )}
                                            </Badge>

                                            {document.signedUrl ? (
                                                <a
                                                    href={document.signedUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-sm font-medium underline underline-offset-4"
                                                >
                                                    View file
                                                </a>
                                            ) : (
                                                <span className="text-xs text-muted-foreground">
                                                    File unavailable
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Existing verification notes */}
                                    {document.verification_notes && (
                                        <div className="rounded-md bg-muted p-3">
                                            <p className="text-xs font-medium">
                                                Administrator&apos;s review notes
                                            </p>
                                            <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">
                                                {document.verification_notes}
                                            </p>
                                        </div>
                                    )}

                                    {/* Document verification actions */}
                                    <div className="border-t pt-4">
                                        <p className="mb-3 text-sm font-medium">
                                            Document Verification
                                        </p>

                                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                                            {/* Verify document */}
                                            <form action={reviewNurseDocument}>
                                                <Input
                                                    type="hidden"
                                                    name="documentId"
                                                    value={document.id}
                                                />
                                                <Input
                                                    type="hidden"
                                                    name="nurseProfileId"
                                                    value={nurse.id}
                                                />
                                                <Input
                                                    type="hidden"
                                                    name="decision"
                                                    value="verified"
                                                />

                                                <Button
                                                    type="submit"
                                                    className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
                                                >
                                                    <span className="inline-flex items-center gap-2">
                                                        <ShieldCheck className="size-4" />
                                                        Verify Document
                                                    </span>
                                                </Button>
                                            </form>

                                            {/* Reject document with an explanation */}
                                            <form
                                                action={reviewNurseDocument}
                                                className="flex-1 space-y-2"
                                            >
                                                <Input
                                                    type="hidden"
                                                    name="documentId"
                                                    value={document.id}
                                                />
                                                <Input
                                                    type="hidden"
                                                    name="nurseProfileId"
                                                    value={nurse.id}
                                                />
                                                <Input
                                                    type="hidden"
                                                    name="decision"
                                                    value="rejected"
                                                />

                                                <label
                                                    htmlFor={`document-reason-${document.id}`}
                                                    className="text-sm font-medium"
                                                >
                                                    Rejection reason
                                                </label>

                                                <Textarea
                                                    id={`document-reason-${document.id}`}
                                                    name="reason"
                                                    required
                                                    rows={2}
                                                    placeholder="Explain what is wrong with this document..."
                                                    className="w-full rounded-md border bg-background p-3 text-sm"
                                                />

                                                <Button
                                                    type="submit"
                                                    className="rounded-md border border-destructive px-4 py-2 text-sm font-medium text-destructive hover:bg-destructive/10"
                                                >
                                                    Reject Document
                                                </Button>
                                            </form>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Employer consent */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <ShieldCheck className="size-5" />
                        Employer Access Consent
                    </CardTitle>
                </CardHeader>

                <CardContent>
                    <div className="flex items-center gap-3">
                        <Badge
                            variant={
                                nurse.employer_access_consent
                                    ? "default"
                                    : "outline"
                            }
                        >
                            {nurse.employer_access_consent
                                ? "Consent granted"
                                : "Consent not granted"}
                        </Badge>

                        <p className="text-sm text-muted-foreground">
                            {nurse.employer_access_consent
                                ? "The nurse has consented to employer access, subject to platform authorization rules."
                                : "The nurse has not consented to employer access."}
                        </p>
                    </div>
                </CardContent>
            </Card>

            {/* Application decision controls */}
            <Card>
                <CardHeader>
                    <CardTitle>Application Decision</CardTitle>
                    <p className="text-sm text-muted-foreground">
                        Review the application and select an appropriate decision.
                    </p>
                </CardHeader>

                <CardContent>
                    {canReview ? (
                        <div className="space-y-5">
                            {/* Approve application */}
                            <form action={reviewNurseApplication}>
                                <Input
                                    type="hidden"
                                    name="nurseProfileId"
                                    value={nurse.id}
                                />
                                <Input
                                    type="hidden"
                                    name="decision"
                                    value="approve"
                                />

                                <Button
                                    type="submit"
                                    className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
                                >
                                    Approve Application
                                </Button>
                            </form>

                            {/* Reject application */}
                            <form
                                action={reviewNurseApplication}
                                className="space-y-3"
                            >
                                <Input
                                    type="hidden"
                                    name="nurseProfileId"
                                    value={nurse.id}
                                />
                                <Input
                                    type="hidden"
                                    name="decision"
                                    value="reject"
                                />

                                <div>
                                    <label
                                        htmlFor="rejection-reason"
                                        className="text-sm font-medium"
                                    >
                                        Rejection reason
                                    </label>

                                    <Textarea
                                        id="rejection-reason"
                                        name="reason"
                                        required
                                        rows={3}
                                        placeholder="Explain why this application is being rejected..."
                                        className="mt-2 w-full rounded-md border bg-background p-3 text-sm"
                                    />
                                </div>

                                <Button
                                    type="submit"
                                    className="rounded-md border border-destructive px-4 py-2 text-sm font-medium text-destructive hover:bg-destructive/10"
                                >
                                    Reject Application
                                </Button>
                            </form>

                            {/* Request corrections */}
                            <form
                                action={reviewNurseApplication}
                                className="space-y-3"
                            >
                                <Input
                                    type="hidden"
                                    name="nurseProfileId"
                                    value={nurse.id}
                                />
                                <Input
                                    type="hidden"
                                    name="decision"
                                    value="request_changes"
                                />

                                <div>
                                    <label
                                        htmlFor="review-notes"
                                        className="text-sm font-medium"
                                    >
                                        Instructions for the nurse
                                    </label>

                                    <Textarea
                                        id="review-notes"
                                        name="reason"
                                        required
                                        rows={3}
                                        placeholder="Explain what information or documents need correction..."
                                        className="mt-2 w-full rounded-md border bg-background p-3 text-sm"
                                    />
                                </div>

                                <Button
                                    type="submit"
                                    className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted"
                                >
                                    Request Changes
                                </Button>
                            </form>
                        </div>
                    ) : (
                        <p className="text-sm text-muted-foreground">
                            This application is currently{" "}
                            {formatLabel(nurse.application_status)}.
                            No further decisions are available.
                        </p>
                    )}
                </CardContent>
            </Card>

            {/* Requested changes */}
            {nurse.review_notes && (
                <Card>
                    <CardHeader>
                        <CardTitle>Requested Changes</CardTitle>
                    </CardHeader>

                    <CardContent>
                        <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                            {nurse.review_notes}
                        </p>
                    </CardContent>
                </Card>
            )}

            {/* Rejection reason */}
            {nurse.rejection_reason && (
                <Card>
                    <CardHeader>
                        <CardTitle>Rejection Reason</CardTitle>
                    </CardHeader>

                    <CardContent>
                        <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                            {nurse.rejection_reason}
                        </p>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
