
import type { Metadata } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";

import "../globals.css";

import { Footer } from "@/components/site/footer";
import { Navbar } from "@/components/site/navbar";
import { bricolage, dmSans } from "@/app/fonts";
import { Providers } from "@/app/providers";
import { routing } from "@/i18n/routing";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
    metadataBase: new URL(
        process.env.NEXT_PUBLIC_SITE_URL || "https://fundikipusa.co.ke"
    ),
    title: {
        default: "Fundi Kipusa | A Better Future for the Youth in Kenya",
        template: "%s | Fundi Kipusa",
    },
    description:
        "Fundi Kipusa is a community-based organisation in Mtwapa, Kilifi, empowering young Kenyans through agriculture, engineering, construction, technology and healthcare programmes.",
    applicationName: "Fundi Kipusa",
    openGraph: {
        type: "website",
        locale: "en_KE",
        siteName: "Fundi Kipusa",
        title: "Fundi Kipusa | A Better Future for the Youth",
        description:
            "Building skills, creating opportunities and empowering communities in Kenya since 2010.",
        url: "/",
    },
    twitter: {
        card: "summary_large_image",
        title: "Fundi Kipusa | A Better Future for the Youth",
        description:
            "Building skills and creating opportunities for young Kenyans.",
    },
    robots: {
        index: true,
        follow: true,
    },
};

type LocaleLayoutProps = {
    children: React.ReactNode;
    params: Promise<{ locale: string }>;
};

// Pre-generate the supported locale routes.
export function generateStaticParams() {
    return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
                                               children,
                                               params,
                                           }: LocaleLayoutProps) {
    const { locale } = await params;

    // Only allow configured languages.
    if (!hasLocale(routing.locales, locale)) {
        notFound();
    }

    const messages = await getMessages();

    return (
        <html
            lang={locale}
            suppressHydrationWarning
            className={cn(
                "antialiased",
                dmSans.variable,
                bricolage.variable,
                "font-sans"
            )}
        >
        <body className="min-h-screen bg-background font-sans text-foreground">
        <NextIntlClientProvider
            locale={locale}
            messages={messages}
        >
            <Providers>
                <div className="flex min-h-screen flex-col">
                    <Navbar />
                    <main className="flex-1">{children}</main>
                    <Footer />
                </div>
            </Providers>
        </NextIntlClientProvider>
        </body>
        </html>
    );
}
