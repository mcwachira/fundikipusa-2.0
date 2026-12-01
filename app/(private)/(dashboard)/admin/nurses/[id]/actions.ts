"use server"
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export async function reviewNurseApplication(formData:FormData){

    // Confirm the current user is an administrator.
    await requireRole(["admin"]);

    const nurseProfileId = String(
        formData.get("nurseProfileId") ?? "",
    );

    const decision = String(formData.get("decision") ?? "");
    const reason = String(formData.get("reason") ?? "").trim();

    // Validate the submitted values before calling Supabase.
    if (
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
            nurseProfileId,
        )
    ) {
        throw new Error("Invalid nurse application ID.");
    }

    if (!["approve", "reject", "request_changes"].includes(decision)) {
        throw new Error("Invalid review decision.");
    }

    if (decision !== "approve" && !reason) {
        throw new Error("Please provide a reason or instructions.");
    }

    const supabase = await createClient();

    // The database function independently verifies the admin role.
    const { error } = await supabase.rpc(
        "admin_review_nurse_application",
        {
            p_nurse_profile_id: nurseProfileId,
            p_decision: decision,
            p_reason: reason || undefined,
        },
    );

    if (error) {
        throw new Error(error.message);
    }

    // Refresh the application list and its review page.
    revalidatePath("/admin/nurses");
    revalidatePath(`/admin/nurses/${nurseProfileId}`);

    redirect(`/admin/nurses/${nurseProfileId}?review=${decision}`);
}


export async function reviewNurseDocument(formData: FormData) {
    // Only administrators may verify or reject nurse documents.
    await requireRole(["admin"]);

    const documentId = String(formData.get("documentId") ?? "");
    const nurseProfileId = String(formData.get("nurseProfileId") ?? "");
    const decision = String(formData.get("decision") ?? "");
    const reason = String(formData.get("reason") ?? "").trim();

    const uuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (!uuidRegex.test(documentId) || !uuidRegex.test(nurseProfileId)) {
        throw new Error("Invalid document or nurse profile ID.");
    }

    if (!["verified", "rejected"].includes(decision)) {
        throw new Error("Invalid document review decision.");
    }

    if (decision === "rejected" && !reason) {
        throw new Error("Please provide a reason for rejecting this document.");
    }

    const supabase = await createClient();

    // The database function independently checks the administrator's role.
    const { error } = await supabase.rpc("admin_review_nurse_document", {
        p_document_id: documentId,
        p_decision: decision,
        p_reason: reason || undefined,
    });

    if (error) {
        throw new Error(error.message);
    }

    // Refresh the application list and the individual review page.
    revalidatePath("/admin/nurses");
    revalidatePath(`/admin/nurses/${nurseProfileId}`);

    redirect(
        `/admin/nurses/${nurseProfileId}?documentReview=${decision}`,
    );
}
