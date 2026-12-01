import { AuthForm } from "@/components/auth/auth-form"

export default async function LoginPage({
    searchParams,
}: {
    searchParams: Promise<{ next?: string | string[] }>
}) {
    const { next } = await searchParams
    const checkoutReturn = typeof next === "string" &&
        /^\/(en|de)\/(checkout|order\/[0-9a-f-]{36})$/i.test(next) ? next : undefined

    return <AuthForm mode="login" accountType="customer" checkoutReturn={checkoutReturn} />
}
