
import { AuthForm } from "@/components/auth/auth-form";

export default function NurseLoginPage() {
    return (
        <AuthForm
            mode="login"
            accountType="nurse"
        />
    );
}
