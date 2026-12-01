import { NativeSelect } from "@/components/ui/native-select";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";

import Link from "next/link";

import { NurseDocumentUploader } from "@/components/nurse/document-uploader";
import { Badge } from "@/components/ui/badge";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

import { requireRole } from "@/lib/auth/session";
import type { Json } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";

import {
    deleteNurseDocument,
    saveNurseProfile,
} from "./actions";

// Safely check whether stored JSON qualifications contain only strings.
function isStringArray(
    value: Json | null | undefined,
): value is string[] {
    return (
        Array.isArray(value) &&
        value.every(
            (item: unknown): item is string =>
                typeof item === "string",
        )
    );
}

export default async function NurseProfilePage() {
    const { user } = await requireRole(["nurse"]);
    const supabase = await createClient();

    // Load the signed-in nurse's existing application, if one exists.
    const { data: nurse, error } = await supabase
        .from("nurse_profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

    if (error) {
        throw new Error(`Unable to load nurse profile: ${error.message}`);
    }

    // Load documents belonging to this nurse's application.
    const { data: documents, error: documentsError } = nurse
        ? await supabase
            .from("nurse_documents")
            .select(`
                id,
                document_type,
                file_name,
                storage_path,
                mime_type,
                file_size,
                verification_status,
                created_at
            `)
            .eq("nurse_profile_id", nurse.id)
            .order("created_at", { ascending: false })
        : { data: [], error: null };

    if (documentsError) {
        throw new Error(
            `Unable to load nurse documents: ${documentsError.message}`,
        );
    }

    // Generate short-lived download links for the private files.
    const documentsWithUrls = await Promise.all(
        (documents ?? []).map(async (document) => {
            const bucket =
                document.document_type === "interview_video"
                    ? "nurse-interview-videos"
                    : "nurse-private-documents";

            const { data, error: signedUrlError } = await supabase.storage
                .from(bucket)
                .createSignedUrl(document.storage_path, 300);

            return {
                ...document,
                signedUrl: signedUrlError ? null : data.signedUrl,
            };
        }),
    );

    // Only drafts and applications returned for corrections are editable.
    const canEdit =
        !nurse ||
        nurse.application_status === "draft" ||
        (
            nurse.application_status === "under_review" &&
            Boolean(nurse.review_notes)
        );

    // Convert stored qualifications into one qualification per line.
    const qualifications = isStringArray(nurse?.qualifications)
        ? nurse.qualifications.join("\n")
        : "";

    return (
        <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
            {/* Page heading */}
            <div className="mb-8 space-y-2">
                <Link
                    href="/nurse/dashboard"
                    className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
                >
                    Back to dashboard
                </Link>

                <p className="pt-4 text-sm font-medium text-primary">
                    NURSE PORTAL
                </p>

                <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                    Professional Profile
                </h1>

                <p className="text-sm text-muted-foreground">
                    Provide your professional details for application review.
                </p>
            </div>

            {/* Application status */}
            {nurse && (
                <div className="mb-6 flex flex-wrap items-center gap-3">
                    <Badge variant="outline">
                        {nurse.application_status.replaceAll("_", " ")}
                    </Badge>

                    {nurse.review_notes && (
                        <span className="text-sm text-muted-foreground">
                            Your administrator has requested changes.
                        </span>
                    )}
                </div>
            )}

            {/* Administrator instructions */}
            {nurse?.review_notes && (
                <Card className="mb-6">
                    <CardHeader>
                        <CardTitle>Administrator Instructions</CardTitle>
                        <CardDescription>
                            Please address these points before resubmitting.
                        </CardDescription>
                    </CardHeader>

                    <CardContent>
                        <p className="whitespace-pre-wrap text-sm">
                            {nurse.review_notes}
                        </p>
                    </CardContent>
                </Card>
            )}

            {/* Editable or read-only profile */}
            {!canEdit ? (
                <Card>
                    <CardHeader>
                        <CardTitle>Profile Editing Unavailable</CardTitle>
                        <CardDescription>
                            Your application is currently being processed
                            or has already received a final decision.
                        </CardDescription>
                    </CardHeader>

                    <CardContent>
                        <p className="text-sm text-muted-foreground">
                            Current status: {nurse?.application_status}
                        </p>

                        <Link
                            href="/nurse/dashboard"
                            className="mt-4 inline-block text-sm font-medium underline underline-offset-4"
                        >
                            Return to dashboard
                        </Link>
                    </CardContent>
                </Card>
            ) : (
                <>
                    {/* Nurse profile form */}
                    <form action={saveNurseProfile} className="space-y-6">
                        {/* Personal information */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Personal Information</CardTitle>
                                <CardDescription>
                                    Enter your contact and location details.
                                </CardDescription>
                            </CardHeader>

                            <CardContent className="grid gap-5 sm:grid-cols-2">
                                <Field
                                    label="First name"
                                    name="first_name"
                                    required
                                    defaultValue={nurse?.first_name ?? ""}
                                />

                                <Field
                                    label="Last name"
                                    name="last_name"
                                    required
                                    defaultValue={nurse?.last_name ?? ""}
                                />

                                <Field
                                    label="Email address"
                                    name="email"
                                    type="email"
                                    required
                                    defaultValue={nurse?.email ?? user.email ?? ""}
                                />

                                <Field
                                    label="Phone number"
                                    name="phone"
                                    required
                                    defaultValue={nurse?.phone ?? ""}
                                />

                                <Field
                                    label="Country"
                                    name="country"
                                    defaultValue={nurse?.country ?? "Kenya"}
                                />

                                <Field
                                    label="County"
                                    name="county"
                                    defaultValue={nurse?.county ?? ""}
                                />

                                <Field
                                    label="Town"
                                    name="town"
                                    defaultValue={nurse?.town ?? ""}
                                />
                            </CardContent>
                        </Card>

                        {/* Professional details */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Professional Details</CardTitle>
                                <CardDescription>
                                    Provide your nursing qualifications and experience.
                                </CardDescription>
                            </CardHeader>

                            <CardContent className="space-y-5">
                                <div className="grid gap-5 sm:grid-cols-2">
                                    <Field
                                        label="Professional title"
                                        name="professional_title"
                                        required
                                        defaultValue={nurse?.professional_title ?? ""}
                                    />

                                    <Field
                                        label="Specialization"
                                        name="specialization"
                                        defaultValue={nurse?.specialization ?? ""}
                                    />

                                    <Field
                                        label="Registration number"
                                        name="registration_number"
                                        required
                                        defaultValue={nurse?.registration_number ?? ""}
                                    />

                                    <Field
                                        label="Licensing body"
                                        name="licensing_body"
                                        defaultValue={nurse?.licensing_body ?? ""}
                                    />

                                    <Field
                                        label="Years of experience"
                                        name="years_experience"
                                        type="number"
                                        min="0"
                                        defaultValue={
                                            nurse?.years_experience?.toString() ?? ""
                                        }
                                    />

                                    <div className="space-y-2">
                                        <label
                                            htmlFor="availability"
                                            className="text-sm font-medium"
                                        >
                                            Availability
                                        </label>

                                        <NativeSelect
                                            id="availability"
                                            name="availability"
                                            defaultValue={nurse?.availability ?? ""}
                                            className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                                        >
                                            <option value="">
                                                Select availability
                                            </option>
                                            <option value="immediately">
                                                Immediately
                                            </option>
                                            <option value="within_one_month">
                                                Within one month
                                            </option>
                                            <option value="within_three_months">
                                                Within three months
                                            </option>
                                            <option value="not_available">
                                                Not currently available
                                            </option>
                                        </NativeSelect>
                                    </div>

                                    <div className="space-y-2">
                                        <label
                                            htmlFor="employment_preference"
                                            className="text-sm font-medium"
                                        >
                                            Employment preference
                                        </label>

                                        <NativeSelect
                                            id="employment_preference"
                                            name="employment_preference"
                                            defaultValue={
                                                nurse?.employment_preference ?? ""
                                            }
                                            className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                                        >
                                            <option value="">
                                                Select preference
                                            </option>
                                            <option value="full_time">
                                                Full time
                                            </option>
                                            <option value="part_time">
                                                Part time
                                            </option>
                                            <option value="contract">
                                                Contract
                                            </option>
                                            <option value="temporary">
                                                Temporary
                                            </option>
                                            <option value="any">
                                                Any opportunity
                                            </option>
                                        </NativeSelect>
                                    </div>
                                </div>

                                <TextAreaField
                                    label="Professional summary"
                                    name="professional_summary"
                                    defaultValue={
                                        nurse?.professional_summary ?? ""
                                    }
                                    placeholder="Describe your nursing experience, skills and professional background."
                                />

                                <TextAreaField
                                    label="Qualifications"
                                    name="qualifications"
                                    defaultValue={qualifications}
                                    placeholder={
                                        "Enter one qualification per line.\nExample: Diploma in Nursing"
                                    }
                                />
                            </CardContent>
                        </Card>

                        {/* Profile form actions */}
                        <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
                            <Button
                                type="submit"
                                name="intent"
                                value="draft"
                                className="rounded-md border px-5 py-2.5 text-sm font-medium hover:bg-muted"
                            >
                                Save Draft
                            </Button>

                            <Button
                                type="submit"
                                name="intent"
                                value="submit"
                                className="rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
                            >
                                Submit for Review
                            </Button>
                        </div>
                    </form>

                    {/* Nurse document uploads */}
                    {nurse && (
                        <Card className="mt-6">
                            <CardHeader>
                                <CardTitle>Professional Documents</CardTitle>
                                <CardDescription>
                                    Upload and manage your CV, professional certificates,
                                    licence and interview video.
                                </CardDescription>
                            </CardHeader>

                            <CardContent className="space-y-6">
                                {/* Allow uploads only when the application is editable. */}
                                {canEdit && (
                                    <NurseDocumentUploader
                                        nurseProfileId={nurse.id}
                                        userId={user.id}
                                    />
                                )}

                                {/* Display documents already uploaded. */}
                                <div className="space-y-4">
                                    <h3 className="font-medium">
                                        Uploaded Documents
                                    </h3>

                                    {documentsWithUrls.length === 0 ? (
                                        <p className="text-sm text-muted-foreground">
                                            You have not uploaded any documents yet.
                                        </p>
                                    ) : (
                                        <div className="space-y-3">
                                            {documentsWithUrls.map((document) => (
                                                <div
                                                    key={document.id}
                                                    className="flex flex-col justify-between gap-3 rounded-lg border p-4 sm:flex-row sm:items-center"
                                                >
                                                    <div className="min-w-0 space-y-1">
                                                        <p className="break-all text-sm font-medium">
                                                            {document.file_name}
                                                        </p>

                                                        <p className="text-xs text-muted-foreground">
                                                            {document.document_type
                                                                .replaceAll("_", " ")
                                                                .replace(
                                                                    /\b\w/g,
                                                                    (char) => char.toUpperCase(),
                                                                )}
                                                            {" · "}
                                                            {document.file_size !== null
                                                                ? `${(
                                                                    document.file_size /
                                                                    (1024 * 1024)
                                                                ).toFixed(2)} MB`
                                                                : "Size unavailable"}
                                                        </p>

                                                        <p className="text-xs text-muted-foreground">
                                                            Uploaded{" "}
                                                            {new Date(
                                                                document.created_at,
                                                            ).toLocaleDateString("en-KE")}
                                                        </p>

                                                        <Badge variant="outline">
                                                            {document.verification_status.replaceAll(
                                                                "_",
                                                                " ",
                                                            )}
                                                        </Badge>
                                                    </div>

                                                    <div className="flex flex-wrap items-center gap-2">
                                                        {document.signedUrl ? (
                                                            <a
                                                                href={document.signedUrl}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="inline-flex w-fit items-center rounded-md border px-3 py-2 text-sm font-medium hover:bg-muted"
                                                            >
                                                                View Document
                                                            </a>
                                                        ) : (
                                                            <span className="text-xs text-muted-foreground">
                                                                File currently unavailable
                                                            </span>
                                                        )}

                                                        {/* Submit the document ID to the secure server action. */}
                                                        {canEdit && (
                                                            <form action={deleteNurseDocument}>
                                                                <Input
                                                                    type="hidden"
                                                                    name="documentId"
                                                                    value={document.id}
                                                                />

                                                                <Button
                                                                    type="submit"
                                                                    className="rounded-md border border-destructive/30 px-3 py-2 text-sm font-medium text-destructive hover:bg-destructive/10"
                                                                >
                                                                    Delete
                                                                </Button>
                                                            </form>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </>
            )}
        </main>
    );
}

// Reusable text input field.
function Field({
                   label,
                   name,
                   defaultValue,
                   type = "text",
                   required = false,
                   min,
               }: {
    label: string;
    name: string;
    defaultValue: string;
    type?: string;
    required?: boolean;
    min?: string;
}) {
    return (
        <div className="space-y-2">
            <label htmlFor={name} className="text-sm font-medium">
                {label}
                {required && (
                    <span className="text-destructive"> *</span>
                )}
            </label>

            <Input
                id={name}
                name={name}
                type={type}
                min={min}
                required={required}
                defaultValue={defaultValue}
                className="h-10 w-full rounded-md border bg-background px-3 text-sm"
            />
        </div>
    );
}

// Reusable multiline text field.
function TextAreaField({
                           label,
                           name,
                           defaultValue,
                           placeholder,
                       }: {
    label: string;
    name: string;
    defaultValue: string;
    placeholder?: string;
}) {
    return (
        <div className="space-y-2">
            <label htmlFor={name} className="text-sm font-medium">
                {label}
            </label>

            <Textarea
                id={name}
                name={name}
                rows={4}
                defaultValue={defaultValue}
                placeholder={placeholder}
                className="w-full rounded-md border bg-background p-3 text-sm"
            />
        </div>
    );
}
