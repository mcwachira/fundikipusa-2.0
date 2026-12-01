import "./../globals.css";

import { bricolage, dmSans } from "@/app/fonts";
import { Providers } from "@/app/providers";
import { cn } from "@/lib/utils";

export default function PrivateRootLayout({
                                              children,
                                          }: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html
            lang="en"
            suppressHydrationWarning
            className={cn(
                "antialiased",
                dmSans.variable,
                bricolage.variable,
                "font-sans"
            )}
        >
        <body className="min-h-screen bg-background font-sans text-foreground">
        <Providers>{children}</Providers>
        </body>
        </html>
    );
}