"use server"
import {revalidatePath} from "next/cache"
import {redirect} from "next/navigation"
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export async function reviewEmployerApplication(formData:FormData){
    // Only administrators can review employer applications.
    await requireRole(["admin"]);

    const employerProfileId = String(
        formData.get("employerProfileId") ?? "",
    );

    const decision = String(formData.get("decision") ?? "");
    const reason = String(formData.get("reason") ?? "").trim();

    const uuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (!uuidRegex.test(employerProfileId)) {
        throw new Error("Invalid employer application ID.");
    }

    if(!['start_review', 'approve', 'reject'].includes(decision)){
        throw new Error("Invalaid employer review decision")
    }
    if (decision === "reject" && !reason) {
        throw new Error("Please provide a reason for rejecting this application.");
    }

    const supabase = await createClient();

    // The database function independently verifies administrator permissions.
    const { error } = await supabase.rpc(
        "admin_review_employer_application",
        {
            p_employer_profile_id: employerProfileId,
            p_decision: decision,
            p_reason: reason || undefined,
        },
    );

    if (error) {
        throw new Error(error.message);
    }

    // Refresh the employer list and individual review page.
    revalidatePath("/admin/employers");
    revalidatePath(`/admin/employers/${employerProfileId}`);
    revalidatePath("/employer/profile");
    revalidatePath("/employer/dashboard");

    redirect(
        `/admin/employers/${employerProfileId}?review=${decision}`,
    );
}

