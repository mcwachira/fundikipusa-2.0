import type { Metadata } from "next";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageHero } from "@/components/site/page-hero";
import { Container } from "@/components/site/container";
import { projects } from "@/lib/site-data";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("projects.metadata");

    return {
        title: t("title"),
        description: t("description"),
        openGraph: {
            title: t("ogTitle"),
            description: t("ogDescription"),
        },
    };
}

export default async function ProjectsPage() {
    const t = await getTranslations("projects");

    return (
        <>
            <PageHero title={t("hero.title")} subtitle={t("hero.subtitle")} />
            <Container className="py-20">
                <div className="mx-auto mb-12 max-w-2xl text-center">
                    <p className="font-semibold uppercase tracking-widest text-primary">{t("listing.eyebrow")}</p>
                    <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">{t("listing.title")}</h2>
                    <p className="mt-4 text-muted-foreground">{t("listing.description")}</p>
                </div>
                <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                    {projects.map((project) => (
                        <Link key={project.slug} href={`/projects/${project.slug}`} className="group overflow-hidden rounded-3xl border border-border bg-card transition duration-300 hover:-translate-y-1 hover:shadow-soft">
                            <div className="relative aspect-[4/3] overflow-hidden">
                                <Image
                                    src={project.image}
                                    alt={t(`items.${project.slug}.imageAlt`)}
                                    fill
                                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                    className="object-cover transition duration-500 group-hover:scale-105"
                                />
                            </div>
                            <div className="p-6">
                                <h2 className="text-2xl font-extrabold">{t(`items.${project.slug}.title`)}</h2>
                                <p className="mt-2 text-muted-foreground">{t(`items.${project.slug}.tagline`)}</p>
                                <span className="mt-5 inline-flex items-center gap-2 font-semibold text-secondary">
                                    {t("listing.learnMore")}
                                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                                </span>
                            </div>
                        </Link>
                    ))}
                </div>
            </Container>
        </>
    );
}
