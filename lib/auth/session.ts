import 'server-only';
import {createClient} from '@/lib/supabase/server';
import {redirect} from "next/navigation";

// These are the roles supported by the Fundi Kipusa application.
export type AppRole =
    | "admin"
    | "nurse"
    | "employer"
    | "customer";

// Retrieves the signed-in user and their assigned database roles.
export async function getUserContext() {
 const supabase = await createClient();
    const {data: {user}, error:userError,} = await supabase.auth.getUser();

    if(userError || !user) {

    return null;
    }

    //read user's role from the protected 'user_roles' table
    const {data:roleRows, error:rolesError} = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id);
    if(rolesError) {
        throw new Error(`Failed to retrieve user roles: ${rolesError.message}`);
    }
    return {
        user,
        roles:(roleRows?? []).map((row) => row.role as AppRole),
    };
}

// Requires a signed-in user, regardless of their role.
export async function requireUser() {
    const context = await getUserContext();

    if (!context) {
        redirect("/login");
    }

    return context;
}

// Requires the user to have at least one of the specified roles.
export async function requireRole(allowedRoles: AppRole[]) {
    const context = await requireUser();

    const hasPermission = context.roles.some((role) =>
        allowedRoles.includes(role),
    );

    if (!hasPermission) {
        redirect("/unauthorized");
    }

    return context;
}

