import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import DonateClient from "@/components/donate/donate-client";
import { Container } from "@/components/site/container";
import { PageHero } from "@/components/site/page-hero";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("donate.metadata");

    return {
        title: t("title"),
        description: t("description"),
        openGraph: { title: t("ogTitle"), description: t("ogDescription") },
    };
}

export default async function DonatePage() {
    const t = await getTranslations("donate");

    return (
        <>
            <PageHero title={t("hero.title")} subtitle={t("hero.subtitle")} />
            <Container className="py-12 sm:py-16 lg:py-20">
                <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
                    <div className="space-y-5">
                        <p className="text-sm font-semibold uppercase tracking-wider text-primary">{t("introduction.eyebrow")}</p>
                        <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t("introduction.title")}</h2>
                        <p className="leading-8 text-muted-foreground">{t("introduction.description")}</p>
                        <div className="rounded-2xl border border-border bg-muted p-5 sm:p-6">
                            <h3 className="font-bold">{t("information.title")}</h3>
                            <p className="mt-2 text-sm leading-7 text-muted-foreground">{t("information.description")}</p>
                        </div>
                    </div>
                    <DonateClient />
                </div>
            </Container>
        </>
    );
}
