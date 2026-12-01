
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

export default function UnauthorizedPage() {
    return (
        <main className="flex min-h-screen items-center justify-center px-4 py-12">
            <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    <CardTitle className="text-2xl">
                        Access denied
                    </CardTitle>

                    <CardDescription>
                        You don&apos;t have permission to access this page.
                        If you believe this is a mistake, please contact the
                        Fundi Kipusa team.
                    </CardDescription>
                </CardHeader>

                <CardContent className="flex flex-col gap-3">
                    <Button className="w-full" nativeButton={false} render={<Link href="/" />}>
                        Return to homepage
                    </Button>

                    <Button
                        variant="outline"
                        className="w-full"
                        nativeButton={false}
                        render={<Link href="/account" />}
                    >
                        Go to my account
                    </Button>
                </CardContent>
            </Card>
        </main>
    );
}
