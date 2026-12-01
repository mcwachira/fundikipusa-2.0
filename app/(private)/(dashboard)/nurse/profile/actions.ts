"use server"
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";


export async function saveNurseProfile(formData:FormData){

    //Confirm hte signed-in user has  the nurse role

    await requireRole(["nurse"]);

    const intent = String(formData.get("intent") ?? "draft");
    const shouldSubmit = intent === "submit";

    if (!["draft", "submit"].includes(intent)) {
        throw new Error("Invalid form action.");
    }

    // Convert the form values into the JSON structure expected by Supabase.
    const qualificationsText = String(
        formData.get("qualifications") ?? "",
    );

    const qualifications = qualificationsText.split("\n").map((item) => item.trim()).filter(Boolean);

    const profile = {
        first_name: String(formData.get("first_name") ?? ""),
        last_name: String(formData.get("last_name") ?? ""),
        phone: String(formData.get("phone") ?? ""),
        email: String(formData.get("email") ?? ""),
        professional_title: String(
            formData.get("professional_title") ?? "",
        ),
        registration_number: String(
            formData.get("registration_number") ?? "",
        ),
        licensing_body: String(formData.get("licensing_body") ?? ""),
        specialization: String(formData.get("specialization") ?? ""),
        professional_summary: String(
            formData.get("professional_summary") ?? "",
        ),
        country: String(formData.get("country") ?? ""),
        county: String(formData.get("county") ?? ""),
        town: String(formData.get("town") ?? ""),
        employment_preference: String(
            formData.get("employment_preference") ?? "",
        ),
        availability: String(formData.get("availability") ?? ""),
        years_experience: String(
            formData.get("years_experience") ?? "",
        ),
        qualifications,
    };

    const supabase = await createClient();

    const { error } = await supabase.rpc("nurse_save_application", {
        p_profile: profile,
        p_submit: shouldSubmit,
    });

    if(error){
        throw new Error(error.message)
    }
// Refresh the nurse dashboard and profile page after saving.
    revalidatePath("/nurse/dashboard");
    revalidatePath("/nurse/profile");

    redirect(
        shouldSubmit
            ? "/nurse/dashboard?submitted=1"
            : "/nurse/profile?saved=1",
    );
}


export async function deleteNurseDocument(formData:FormData){
    //Ensure only an authenticated nurse can request document deletion

    await requireRole(["nurse"]);

    const documentId = String(formData.get("documentId") ?? "");

    // Validate the document ID before calling the database.
    if (
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
            documentId,
        )
    ) {
        throw new Error("Invalid document ID.");
    }

    const supabase = await createClient();
    // The database verifies ownership and edit permissions, deletes the
    // document record, and returns its authoritative Storage location.
    const { data, error } = await supabase.rpc("nurse_delete_document", {
        p_document_id: documentId,
    });

    if (error) {
        throw new Error(error.message);
    }

    const result = data as {
        bucket?: string;
        storage_path?: string;
    } | null;

    // Only permit the two private nurse document buckets.
    if (
        !result ||
        !["nurse-private-documents", "nurse-interview-videos"].includes(
            result.bucket ?? "",
        ) ||
        !result.storage_path
    ) {
        throw new Error(
            "The document record was deleted, but its Storage location could not be verified.",
        );
    }

    // Remove the corresponding private file from Supabase Storage.
    const { error: storageError } = await supabase.storage
        .from(result.bucket as "nurse-private-documents" | "nurse-interview-videos")
        .remove([result.storage_path]);

    if (storageError) {
        throw new Error(
            `The document record was deleted, but the Storage file could not be removed: ${storageError.message}`,
        );
    }

    // Refresh the nurse profile and document list.
    revalidatePath("/nurse/profile");
    revalidatePath("/nurse/dashboard");

    redirect("/nurse/profile?documentDeleted=1");
}

export async function reviewNurseDocument(formData:FormData){
// Only administrators can review nurse documents.
    await requireRole(["admin"]);

    const documentId = String(formData.get("documentId") ?? "");
    const nurseProfileId = String(formData.get("nurseProfileId") ?? "");
    const decision = String(formData.get("decision") ?? "");
    const reason = String(formData.get("reason") ?? "").trim();

    // Validate the document and nurse profile IDs.
    const uuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (!uuidRegex.test(documentId) || !uuidRegex.test(nurseProfileId)) {
        throw new Error("Invalid document or nurse profile ID.");
    }

    // Accept only the supported document decisions.
    if (!["verified", "rejected"].includes(decision)) {
        throw new Error("Invalid document review decision.");
    }

    // A rejection must include an explanation.
    if (decision === "rejected" && !reason) {
        throw new Error("Please provide a reason for rejecting this document.");
    }

    const supabase = await createClient();

    // The database independently verifies the administrator's permission.
    const { error } = await supabase.rpc(
        "admin_review_nurse_document",
        {
            p_document_id: documentId,
            p_decision: decision,
            p_reason: reason || undefined,
        },
    );

    if (error) {
        throw new Error(error.message);
    }

    // Refresh the administrator's nurse review page.
    revalidatePath("/admin/nurses");
    revalidatePath(`/admin/nurses/${nurseProfileId}`);

    redirect(`/admin/nurses/${nurseProfileId}?documentReview=${decision}`);
}