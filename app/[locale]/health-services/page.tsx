
import type { Metadata } from "next";
import Image from "next/image";
import NextLink from "next/link";
import { getTranslations } from "next-intl/server";
import nurse from "@/assets/nurse.webp";

import { Container } from "@/components/site/container";
import { PageHero } from "@/components/site/page-hero";
import { ArrowRight } from "lucide-react";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("health");

    return {
        title: t("metadata.title"),
        description: t("metadata.description"),
        openGraph: {
            title: t("metadata.ogTitle"),
            description: t("metadata.ogDescription"),
        },
    };
}

export default async function HealthServicesPage() {
    const t = await getTranslations("health");

    const principles = [
        t("principles.first"),
        t("principles.second"),
        t("principles.third"),
    ];

    const steps = [
        {
            number: "01",
            title: t("steps.selection.title"),
            description: t("steps.selection.description"),
        },
        {
            number: "02",
            title: t("steps.paperwork.title"),
            description: t("steps.paperwork.description"),
        },
        {
            number: "03",
            title: t("steps.placement.title"),
            description: t("steps.placement.description"),
        },
    ];

    return (
        <>
            <PageHero
                title={t("hero.title")}
                subtitle={t("hero.subtitle")}
            />

            <Container className="py-12 sm:py-16 lg:py-20">
                <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
                    <div className="space-y-6">
                        <p className="text-sm font-semibold uppercase tracking-wider text-primary">
                            {t("introduction.eyebrow")}
                        </p>

                        <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                            {t("introduction.title")}
                        </h2>

                        <p className="leading-8 text-muted-foreground">
                            {t("introduction.paragraphOne")}
                        </p>

                        <p className="leading-8 text-muted-foreground">
                            {t("introduction.paragraphTwo")}
                        </p>
                    </div>

                    <div className="relative mx-auto aspect-[4/3] w-full max-w-2xl overflow-hidden rounded-3xl shadow-soft">
                        <Image
                            src={nurse}
                            alt={t("introduction.imageAlt")}
                            fill
                            priority
                            sizes="(max-width: 1024px) 100vw, 50vw"
                            className="object-cover"
                        />
                    </div>
                </div>
            </Container>

            <section className="bg-muted py-14 sm:py-16 lg:py-20">
                <Container>
                    <div className="max-w-2xl">
                        <p className="text-sm font-semibold uppercase tracking-wider text-primary">
                            {t("principles.eyebrow")}
                        </p>

                        <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
                            {t("principles.title")}
                        </h2>

                        <p className="mt-4 leading-7 text-muted-foreground">
                            {t("principles.description")}
                        </p>
                    </div>

                    <div className="mt-9 grid gap-5 md:grid-cols-3">
                        {principles.map((principle, index) => (
                            <article
                                key={index}
                                className="rounded-3xl border border-border bg-card p-6 sm:p-8"
                            >
                                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary font-bold text-secondary-foreground">
                                    0{index + 1}
                                </div>

                                <p className="mt-6 leading-7 text-muted-foreground">
                                    {principle}
                                </p>
                            </article>
                        ))}
                    </div>

                    <div className="mt-16">
                        <p className="text-sm font-semibold uppercase tracking-wider text-primary">
                            {t("process.eyebrow")}
                        </p>

                        <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
                            {t("process.title")}
                        </h2>

                        <div className="mt-9 grid gap-5 md:grid-cols-3">
                            {steps.map((step) => (
                                <article
                                    key={step.number}
                                    className="rounded-3xl border border-border bg-card p-6 sm:p-8"
                                >
                                    <span className="text-sm font-bold tracking-widest text-primary">
                                        {step.number}
                                    </span>

                                    <h3 className="mt-4 text-xl font-bold">
                                        {step.title}
                                    </h3>

                                    <p className="mt-3 leading-7 text-muted-foreground">
                                        {step.description}
                                    </p>
                                </article>
                            ))}
                        </div>
                    </div>
                </Container>
            </section>

            <Container className="py-14 sm:py-16 lg:py-20">
                <div className="mb-9 max-w-2xl">
                    <p className="text-sm font-semibold uppercase tracking-wider text-primary">
                        {t("contact.eyebrow")}
                    </p>

                    <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
                        {t("contact.title")}
                    </h2>

                    <p className="mt-4 leading-7 text-muted-foreground">
                        {t("contact.description")}
                    </p>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                    <article className="rounded-3xl border border-border bg-card p-6 sm:p-8">
                        <h3 className="text-xl font-bold">
                            {t("contact.germany")}
                        </h3>

                        <div className="mt-5 space-y-4">
                            <div>
                                <p className="font-semibold">Abbas Nargessi</p>
                                <a
                                    href="mailto:an@fundikipusa.co.ke"
                                    className="break-all text-sm text-primary underline underline-offset-4"
                                >
                                    an@fundikipusa.co.ke
                                </a>
                            </div>

                            <div>
                                <p className="font-semibold">Heino Dahmen</p>
                                <a
                                    href="mailto:heino@fundikipusa.co.ke"
                                    className="break-all text-sm text-primary underline underline-offset-4"
                                >
                                    heino@fundikipusa.co.ke
                                </a>
                            </div>
                        </div>
                    </article>

                    <article className="rounded-3xl border border-border bg-card p-6 sm:p-8">
                        <h3 className="text-xl font-bold">
                            {t("contact.kenya")}
                        </h3>

                        <div className="mt-5">
                            <p className="font-semibold">Mark Murimi</p>
                            <a
                                href="mailto:mark@stephenmccormick.co.ke"
                                className="break-all text-sm text-primary underline underline-offset-4"
                            >
                                mark@stephenmccormick.co.ke
                            </a>
                        </div>

                        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                            <NextLink
                                href="/nurse/signup"
                                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-center font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                            >
                                {t("contact.nurseCta")}
                                <ArrowRight className="h-4 w-4" />
                            </NextLink>

                            <NextLink
                                href="/employer/signup"
                                className="inline-flex items-center justify-center gap-2 rounded-full bg-secondary px-5 py-3 text-center font-semibold text-secondary-foreground transition-opacity hover:opacity-90"
                            >
                                {t("contact.employerCta")}
                                <ArrowRight className="h-4 w-4" />
                            </NextLink>
                        </div>
                    </article>
                </div>
            </Container>
        </>
    );
}
