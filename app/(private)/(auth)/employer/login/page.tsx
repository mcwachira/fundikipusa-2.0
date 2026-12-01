
import { AuthForm } from "@/components/auth/auth-form";

export default function EmployerLoginPage() {
    return (
        <AuthForm
            mode="login"
            accountType="employer"
        />
    );
}
