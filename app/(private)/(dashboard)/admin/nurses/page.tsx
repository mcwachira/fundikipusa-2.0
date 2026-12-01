import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

import Link from "next/link";
import {
    ArrowRight,
    BriefcaseBusiness,
    MapPin,
    Users,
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

// Formats application status for display.
function formatStatus(status: string) {
    return status.replaceAll("_", " ");
}

// Assigns a visual style based on application status.
function getStatusVariant(status: string) {
    switch (status) {
        case "approved":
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

export default async function NurseApplicationsPage() {
    // Restrict this page to administrators.
    await requireRole(["admin"]);

    const supabase = await createClient();

    // Retrieve nurse applications, newest submissions first.
    const { data: applications, error } = await supabase
        .from("nurse_profiles")
        .select(`
      id,
      first_name,
      last_name,
      email,
      phone,
      professional_title,
      registration_number,
      specialization,
      county,
      application_status,
      submitted_at,
      created_at
    `)
        .order("created_at", { ascending: false });

    if (error) {
        throw new Error(
            `Unable to load nurse applications: ${error.message}`,
        );
    }

    const records = applications ?? [];

    const pendingCount = records.filter(
        (application) =>
            application.application_status === "submitted" ||
            application.application_status === "under_review",
    ).length;

    const approvedCount = records.filter(
        (application) =>
            application.application_status === "approved",
    ).length;

    return (
        <div className="space-y-8">
            {/* Page heading */}
            <div>
                <p className="text-sm font-medium text-muted-foreground">
                    Administration / Nursing
                </p>

                <h1 className="mt-1 text-2xl font-bold tracking-tight">
                    Nurse Applications
                </h1>

                <p className="mt-2 text-sm text-muted-foreground">
                    Review and manage nurse registrations and applications.
                </p>
            </div>

            {/* Application statistics */}
            <div className="grid gap-4 sm:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            Total Applications
                        </CardTitle>
                        <Users className="size-4 text-muted-foreground" />
                    </CardHeader>

                    <CardContent>
                        <p className="text-2xl font-bold tabular-nums">
                            {records.length}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            Awaiting Review
                        </CardTitle>
                        <BriefcaseBusiness className="size-4 text-muted-foreground" />
                    </CardHeader>

                    <CardContent>
                        <p className="text-2xl font-bold tabular-nums">
                            {pendingCount}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            Approved Nurses
                        </CardTitle>
                        <Users className="size-4 text-muted-foreground" />
                    </CardHeader>

                    <CardContent>
                        <p className="text-2xl font-bold tabular-nums">
                            {approvedCount}
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Applications table */}
            <Card>
                <CardHeader>
                    <CardTitle>All Applications</CardTitle>
                    <p className="text-sm text-muted-foreground">
                        Nurse registrations received by Fundi Kipusa.
                    </p>
                </CardHeader>

                <CardContent>
                    {records.length === 0 ? (
                        <div className="py-12 text-center">
                            <Users className="mx-auto size-10 text-muted-foreground" />

                            <h2 className="mt-4 font-semibold">
                                No nurse applications yet
                            </h2>

                            <p className="mt-2 text-sm text-muted-foreground">
                                Applications will appear here when nurses register
                                and submit their profiles.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <Table className="w-full text-sm">
                                <TableHeader>
                                <TableRow className="border-b text-left text-muted-foreground">
                                    <TableHead className="px-3 py-3 font-medium">Applicant</TableHead>
                                    <TableHead className="px-3 py-3 font-medium">Specialization</TableHead>
                                    <TableHead className="px-3 py-3 font-medium">Location</TableHead>
                                    <TableHead className="px-3 py-3 font-medium">Status</TableHead>
                                    <TableHead className="px-3 py-3 font-medium">Submitted</TableHead>
                                    <TableHead className="px-3 py-3 text-right font-medium">
                                        Action
                                    </TableHead>
                                </TableRow>
                                </TableHeader>

                                <TableBody>
                                {records.map((application) => (
                                    <TableRow
                                        key={application.id}
                                        className="border-b last:border-0"
                                    >
                                        <TableCell className="px-3 py-4">
                                            <p className="font-medium">
                                                {application.first_name}{" "}
                                                {application.last_name}
                                            </p>

                                            <p className="mt-1 text-xs text-muted-foreground">
                                                {application.email}
                                            </p>

                                            {application.registration_number && (
                                                <p className="mt-1 text-xs text-muted-foreground">
                                                    Reg: {application.registration_number}
                                                </p>
                                            )}
                                        </TableCell>

                                        <TableCell className="px-3 py-4">
                                            {application.specialization || "Not specified"}
                                        </TableCell>

                                        <TableCell className="px-3 py-4">
                        <span className="flex items-center gap-1 text-muted-foreground">
                          <MapPin className="size-3.5" />
                            {application.county || "Not specified"}
                        </span>
                                        </TableCell>

                                        <TableCell className="px-3 py-4">
                                            <Badge
                                                variant={
                                                    getStatusVariant(
                                                        application.application_status,
                                                    ) as
                                                        | "default"
                                                        | "secondary"
                                                        | "destructive"
                                                        | "outline"
                                                }
                                            >
                                                {formatStatus(
                                                    application.application_status,
                                                )}
                                            </Badge>
                                        </TableCell>

                                        <TableCell className="px-3 py-4 text-muted-foreground">
                                            {application.submitted_at
                                                ? new Date(
                                                    application.submitted_at,
                                                ).toLocaleDateString()
                                                : "Not submitted"}
                                        </TableCell>

                                        <TableCell className="px-3 py-4 text-right">
                                            <Link
                                                href={`/admin/nurses/${application.id}`}
                                                className="inline-flex items-center gap-2 font-medium hover:underline"
                                            >
                                                Review
                                                <ArrowRight className="size-4" />
                                            </Link>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
