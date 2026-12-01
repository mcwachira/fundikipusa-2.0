import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { team } from "@/lib/site-data";
import { PageHero } from "@/components/site/page-hero";
import { Container } from "@/components/site/container";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("about.metadata");

    return {
        title: t("title"),
        description: t("description"),
        openGraph: {
            title: t("ogTitle"),
            description: t("ogDescription"),
        },
    };
}

export default async function AboutPage() {
    const t = await getTranslations("about");

    return (
        <>
            <PageHero title={t("hero.title")} subtitle={t("hero.subtitle")} />

            <Container className="grid items-center gap-12 py-20 md:grid-cols-2">
                <div className="space-y-4 text-lg leading-relaxed text-muted-foreground">
                    <p>{t("introduction.paragraphOne")}</p>
                    <p>{t("introduction.paragraphTwo")}</p>
                    <p>{t("introduction.paragraphThree")}</p>
                    <p>{t("introduction.paragraphFour")}</p>
                </div>
                <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-soft">
                    <Image
                        src="/images/about/about2.png"
                        alt={t("introduction.imageAlt")}
                        fill
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-cover"
                    />
                </div>
            </Container>

            <section className="bg-header py-16 text-center text-navy-foreground">
                <p className="mx-auto max-w-3xl px-4 font-display text-2xl italic leading-relaxed sm:text-3xl">
                    {t("philosophy")}
                </p>
            </section>

            <Container className="grid items-center gap-12 py-20 md:grid-cols-2">
                <div>
                    <p className="font-semibold uppercase tracking-widest text-primary">{t("mission.eyebrow")}</p>
                    <h2 className="mt-3 text-4xl font-extrabold">{t("mission.title")}</h2>
                    <p className="mt-4 text-xl leading-relaxed text-muted-foreground">{t("mission.description")}</p>
                    <Link href="/donate" className="mt-6 inline-flex items-center rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground transition hover:opacity-90">
                        {t("mission.cta")}
                    </Link>
                </div>
                <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-soft">
                    <Image
                        src="/images/pages/fundikipusa-farming-1.jpg"
                        alt={t("mission.imageAlt")}
                        fill
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-cover"
                    />
                </div>
            </Container>

            <section className="bg-muted py-20">
                <Container>
                    <div className="mx-auto max-w-2xl text-center">
                        <p className="font-semibold uppercase tracking-widest text-primary">{t("team.eyebrow")}</p>
                        <h2 className="mt-3 text-4xl font-extrabold">{t("team.title")}</h2>
                        <p className="mt-4 text-muted-foreground">{t("team.description")}</p>
                    </div>
                    <div className="mt-10 grid grid-cols-2 gap-6 md:grid-cols-4">
                        {team.map((member) => (
                            <div key={member.name} className="rounded-2xl border border-border bg-card p-6 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-soft">
                                <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-secondary font-display text-2xl font-bold text-secondary-foreground">
                                    {member.name.split(" ").map((word) => word[0]).join("").slice(0, 3).toUpperCase()}
                                </div>
                                <h3 className="mt-4 font-display font-bold">{member.name}</h3>
                                <p className="mt-1 text-sm text-muted-foreground">{t(`team.roles.${member.roleKey}`)}</p>
                            </div>
                        ))}
                    </div>
                </Container>
            </section>
        </>
    );
}
