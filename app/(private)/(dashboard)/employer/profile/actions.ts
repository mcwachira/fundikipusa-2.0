
"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export async function saveEmployerProfile(formData: FormData) {
    // Only authenticated employers can submit company applications.
    await requireRole(["employer"]);

    const companyName = String(formData.get("companyName") ?? "").trim();
    const contactPerson = String(formData.get("contactPerson") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim().toLowerCase();

    // Validate the required fields before calling Supabase.
    if (!companyName || !contactPerson || !email) {
        throw new Error(
            "Company name, contact person and email are required.",
        );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new Error("Please provide a valid email address.");
    }

    // Build the profile payload using the existing database columns.
    const profile = {
        company_name: companyName,
        contact_person: contactPerson,
        email,
        phone: String(formData.get("phone") ?? "").trim(),
        registration_number: String(
            formData.get("registrationNumber") ?? "",
        ).trim(),
        organization_type: String(
            formData.get("organizationType") ?? "",
        ).trim(),
        industry: String(formData.get("industry") ?? "").trim(),
        country: String(formData.get("country") ?? "Kenya").trim(),
        county: String(formData.get("county") ?? "").trim(),
        town: String(formData.get("town") ?? "").trim(),
        website: String(formData.get("website") ?? "").trim(),
        company_description: String(
            formData.get("companyDescription") ?? "",
        ).trim(),
    };

    const supabase = await createClient();

    // The database function enforces ownership and verification rules.
    const { error } = await supabase.rpc("save_employer_application", {
        p_profile: profile,
    });

    if (error) {
        throw new Error(error.message);
    }

    revalidatePath("/employer/profile");
    revalidatePath("/employer/dashboard");
    revalidatePath("/admin/employers");

    redirect("/employer/dashboard?application=submitted");
}
