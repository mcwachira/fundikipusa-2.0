import { NativeSelect } from "@/components/ui/native-select";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import Link from "next/link"
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

import { saveEmployerProfile } from "./actions";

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

export default async function EmployerProfilePage(){
    // Only authenticated employers can access this page.
    await requireRole(["employer"]);

    const supabase = await createClient();

    const {
        data: { user },
        error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
        throw new Error("Unable to load your account.");
    }

    // Load the company profile belonging to the signed-in employer.
    const { data: profile, error } = await supabase
        .from("employer_profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

    if (error) {
        throw new Error("Unable to load your employer profile.");
    }

    const status = profile?.verification_status ?? "not_submitted";

    // Match the editing rules enforced by the database function.
    const canEdit =
        !profile ||
        status === "pending" ||
        status === "rejected";

    const inputClassName =
        "w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60";

    const labelClassName = "text-sm font-medium";

    return (
        <div className="mx-auto w-full max-w-4xl space-y-6">
            <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Company Profile
                        </h1>

                        <p className="text-sm text-muted-foreground">
                            Provide your organisation`&lsquo;`s information for
                            verification and access to the candidate
                            marketplace.
                        </p>
                    </div>

                    <Link
                        href="/employer/dashboard"
                        className="text-sm font-medium text-primary hover:underline"
                    >
                        Back to Dashboard
                    </Link>
                </div>
            </div>

            {profile && (
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">
                            Verification Status
                        </CardTitle>

                        <CardDescription>
                            Your company application status.
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-3">
                        <Badge variant={getStatusVariant(status)}>
                            {formatStatus(status)}
                        </Badge>

                        {status === "pending" && (
                            <p className="text-sm text-muted-foreground">
                                Your application has been submitted and is
                                awaiting review. You can still update your
                                company information.
                            </p>
                        )}

                        {status === "under_review" && (
                            <p className="text-sm text-muted-foreground">
                                Your application is currently being reviewed.
                                You cannot edit your company details until
                                the review is complete.
                            </p>
                        )}

                        {status === "verified" && (
                            <p className="text-sm text-muted-foreground">
                                Your company has been verified. You can now
                                access employer features available to verified
                                organisations.
                            </p>
                        )}

                        {status === "rejected" && (
                            <div className="space-y-2">
                                <p className="text-sm text-muted-foreground">
                                    Your application was not approved. Review
                                    the administrator`&lsquo;`s feedback and update
                                    your details before resubmitting.
                                </p>

                                {profile.rejection_reason && (
                                    <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3">
                                        <p className="text-sm font-medium">
                                            Administrator Feedback
                                        </p>

                                        <p className="mt-1 text-sm text-muted-foreground">
                                            {profile.rejection_reason}
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}

                        {status === "suspended" && (
                            <p className="text-sm text-destructive">
                                Your employer account is suspended. Please
                                contact the administrator for assistance.
                            </p>
                        )}
                    </CardContent>
                </Card>
            )}

            <Card>
                <CardHeader>
                    <CardTitle>Organisation Information</CardTitle>

                    <CardDescription>
                        {canEdit
                            ? "Complete the information below. Required fields are marked with an asterisk."
                            : "Your company information is currently read-only."}
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    <form action={saveEmployerProfile} className="space-y-6">
                        <div className="grid gap-5 sm:grid-cols-2">
                            <div className="space-y-2">
                                <label
                                    htmlFor="companyName"
                                    className={labelClassName}
                                >
                                    Company / Organisation Name *
                                </label>

                                <Input
                                    id="companyName"
                                    name="companyName"
                                    required
                                    maxLength={200}
                                    disabled={!canEdit}
                                    defaultValue={profile?.company_name ?? ""}
                                    className={inputClassName}
                                />
                            </div>

                            <div className="space-y-2">
                                <label
                                    htmlFor="contactPerson"
                                    className={labelClassName}
                                >
                                    Contact Person *
                                </label>

                                <Input
                                    id="contactPerson"
                                    name="contactPerson"
                                    required
                                    maxLength={200}
                                    disabled={!canEdit}
                                    defaultValue={profile?.contact_person ?? ""}
                                    className={inputClassName}
                                />
                            </div>

                            <div className="space-y-2">
                                <label
                                    htmlFor="email"
                                    className={labelClassName}
                                >
                                    Business Email *
                                </label>

                                <Input
                                    id="email"
                                    name="email"
                                    type="email"
                                    required
                                    maxLength={254}
                                    disabled={!canEdit}
                                    defaultValue={profile?.email ?? user.email ?? ""}
                                    className={inputClassName}
                                />
                            </div>

                            <div className="space-y-2">
                                <label
                                    htmlFor="phone"
                                    className={labelClassName}
                                >
                                    Phone Number
                                </label>

                                <Input
                                    id="phone"
                                    name="phone"
                                    type="tel"
                                    maxLength={30}
                                    disabled={!canEdit}
                                    defaultValue={profile?.phone ?? ""}
                                    className={inputClassName}
                                />
                            </div>

                            <div className="space-y-2">
                                <label
                                    htmlFor="registrationNumber"
                                    className={labelClassName}
                                >
                                    Registration Number
                                </label>

                                <Input
                                    id="registrationNumber"
                                    name="registrationNumber"
                                    maxLength={100}
                                    disabled={!canEdit}
                                    defaultValue={profile?.registration_number ?? ""}
                                    className={inputClassName}
                                />
                            </div>

                            <div className="space-y-2">
                                <label
                                    htmlFor="organizationType"
                                    className={labelClassName}
                                >
                                    Organisation Type
                                </label>

                                <NativeSelect
                                    id="organizationType"
                                    name="organizationType"
                                    disabled={!canEdit}
                                    defaultValue={profile?.organization_type ?? ""}
                                    className={inputClassName}
                                >
                                    <option value="">Select organisation type</option>
                                    <option value="Private Company">
                                        Private Company
                                    </option>
                                    <option value="Public Company">
                                        Public Company
                                    </option>
                                    <option value="Government">
                                        Government
                                    </option>
                                    <option value="NGO">
                                        NGO
                                    </option>
                                    <option value="Recruitment Agency">
                                        Recruitment Agency
                                    </option>
                                    <option value="Healthcare Provider">
                                        Healthcare Provider
                                    </option>
                                    <option value="Other">Other</option>
                                </NativeSelect>
                            </div>

                            <div className="space-y-2">
                                <label
                                    htmlFor="industry"
                                    className={labelClassName}
                                >
                                    Industry
                                </label>

                                <Input
                                    id="industry"
                                    name="industry"
                                    maxLength={150}
                                    disabled={!canEdit}
                                    defaultValue={profile?.industry ?? ""}
                                    placeholder="e.g. Healthcare, Recruitment"
                                    className={inputClassName}
                                />
                            </div>

                            <div className="space-y-2">
                                <label
                                    htmlFor="country"
                                    className={labelClassName}
                                >
                                    Country
                                </label>

                                <Input
                                    id="country"
                                    name="country"
                                    maxLength={100}
                                    disabled={!canEdit}
                                    defaultValue={profile?.country ?? "Kenya"}
                                    className={inputClassName}
                                />
                            </div>

                            <div className="space-y-2">
                                <label
                                    htmlFor="county"
                                    className={labelClassName}
                                >
                                    County / State
                                </label>

                                <Input
                                    id="county"
                                    name="county"
                                    maxLength={100}
                                    disabled={!canEdit}
                                    defaultValue={profile?.county ?? ""}
                                    className={inputClassName}
                                />
                            </div>

                            <div className="space-y-2">
                                <label
                                    htmlFor="town"
                                    className={labelClassName}
                                >
                                    Town / City
                                </label>

                                <Input
                                    id="town"
                                    name="town"
                                    maxLength={100}
                                    disabled={!canEdit}
                                    defaultValue={profile?.town ?? ""}
                                    className={inputClassName}
                                />
                            </div>

                            <div className="space-y-2 sm:col-span-2">
                                <label
                                    htmlFor="website"
                                    className={labelClassName}
                                >
                                    Company Website
                                </label>

                                <Input
                                    id="website"
                                    name="website"
                                    type="url"
                                    maxLength={500}
                                    disabled={!canEdit}
                                    defaultValue={profile?.website ?? ""}
                                    placeholder="https://example.com"
                                    className={inputClassName}
                                />
                            </div>

                            <div className="space-y-2 sm:col-span-2">
                                <label
                                    htmlFor="companyDescription"
                                    className={labelClassName}
                                >
                                    Company Description
                                </label>

                                <Textarea
                                    id="companyDescription"
                                    name="companyDescription"
                                    rows={5}
                                    maxLength={5000}
                                    disabled={!canEdit}
                                    defaultValue={profile?.company_description ?? ""}
                                    placeholder="Tell us about your organisation and the services you provide..."
                                    className={inputClassName}
                                />
                            </div>
                        </div>

                        {canEdit && (
                            <div className="flex flex-wrap items-center gap-3">
                                <Button
                                    type="submit"
                                    className="inline-flex items-center justify-center rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
                                >
                                    {status === "rejected"
                                        ? "Update and Resubmit Application"
                                        : profile
                                            ? "Save Company Details"
                                            : "Submit Company Application"}
                                </Button>

                                <p className="text-xs text-muted-foreground">
                                    Your information will be reviewed by an
                                    administrator.
                                </p>
                            </div>
                        )}
                    </form>
                </CardContent>
            </Card>
        </div>


    )
}