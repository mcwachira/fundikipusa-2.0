import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageHero } from "@/components/site/page-hero";
import { Container } from "@/components/site/container";
import { ContactForm } from "@/components/site/contact-form";
import { projects, toneClass } from "@/lib/site-data";

type ProjectPageProps = {
    params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
    return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
    const { slug } = await params;
    const project = projects.find((item) => item.slug === slug);

    if (!project) {
        const t = await getTranslations("projects.detail");
        return {
            title: t("notFound"),
            robots: { index: false, follow: false },
        };
    }

    const t = await getTranslations(`projects.items.${project.slug}`);
    const title = t("title");
    const tagline = t("tagline");
    const intro = t("intro");

    return {
        title,
        description: intro.slice(0, 155),
        openGraph: {
            title: `${title} | Fundi Kipusa`,
            description: tagline,
            images: [project.image],
        },
    };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
    const { slug } = await params;
    const project = projects.find((item) => item.slug === slug);

    if (!project) notFound();

    const t = await getTranslations("projects");
    const itemT = await getTranslations(`projects.items.${project.slug}`);

    return (
        <>
            <PageHero title={itemT("title")} subtitle={itemT("tagline")} />
            <Container className="grid items-center gap-12 py-16 md:grid-cols-2">
                <div>
                    <p className="font-semibold uppercase tracking-widest text-primary">{t("detail.eyebrow")}</p>
                    <h2 className="mt-3 text-3xl font-extrabold">{t("detail.about", { title: itemT("title") })}</h2>
                    <p className="mt-5 text-lg leading-relaxed text-muted-foreground">{itemT("intro")}</p>
                    <Link href="/projects" className="mt-6 inline-flex items-center font-semibold text-secondary hover:underline">
                        {t("detail.allProjects")}
                    </Link>
                </div>
                <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-soft">
                    <Image src={project.image} alt={itemT("imageAlt")} fill priority sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
                </div>
            </Container>
            <Container className="pb-16">
                <div className="grid gap-6 lg:grid-cols-3">
                    {["context", "practice", "relevance"].map((section) => (
                        <article key={section} className="rounded-3xl border border-border bg-card p-6 sm:p-8">
                            <h2 className="text-xl font-bold sm:text-2xl">{itemT(`sections.${section}.title`)}</h2>
                            <p className="mt-4 leading-7 text-muted-foreground">{itemT(`sections.${section}.text`)}</p>
                        </article>
                    ))}
                </div>
            </Container>
            <section className="grid md:grid-cols-3">
                {project.pillars.map((pillar, index) => {
                    const pillarTitle = index === 0
                        ? itemT("pillars.1.title")
                        : index === 1
                            ? itemT("pillars.2.title")
                            : itemT("pillars.3.title");
                    const pillarText = index === 0
                        ? itemT("pillars.1.text")
                        : index === 1
                            ? itemT("pillars.2.text")
                            : itemT("pillars.3.text");
                    return (
                        <div key={`${project.slug}-${index}`} className={`p-8 sm:p-10 ${toneClass[pillar.tone]}`}>
                            <h2 className="text-2xl font-extrabold">{pillarTitle}</h2>
                            <p className="mt-3 leading-relaxed opacity-90">{pillarText}</p>
                        </div>
                    );
                })}
            </section>
            {project.media.length > 0 && (
                <Container className="py-16">
                    <div className="mb-8 max-w-2xl">
                        <p className="font-semibold uppercase tracking-widest text-primary">{t("detail.mediaEyebrow")}</p>
                        <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">{t("detail.mediaTitle")}</h2>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {project.media.map((src, index) => (
                            <figure key={src} className="overflow-hidden rounded-2xl border border-border bg-card">
                                <div className="relative aspect-[4/3]">
                                    <Image src={src} alt={itemT(`mediaAlt.${index}`)} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover" />
                                </div>
                                <figcaption className="p-4 text-sm leading-6 text-muted-foreground">{itemT(`mediaAlt.${index}`)}</figcaption>
                            </figure>
                        ))}
                    </div>
                </Container>
            )}
            {project.slug === "design-gym" && (
                <Container className="pb-16">
                    <div className="max-w-3xl">
                        <h2 className="text-2xl font-bold sm:text-3xl">{itemT("video.title")}</h2>
                        <p className="mt-3 leading-7 text-muted-foreground">{itemT("video.description")}</p>
                        <video className="mt-6 aspect-square w-full max-w-xl rounded-2xl bg-black object-contain" controls playsInline preload="none" poster={project.image} aria-label={itemT("video.title")}>
                            <source src="/images/gym/gym.mp4" type="video/mp4" />
                            {itemT("video.fallback")}
                        </video>
                    </div>
                </Container>
            )}
            <Container className="max-w-3xl py-20">
                <div className="mb-8 text-center">
                    <p className="font-semibold uppercase tracking-widest text-primary">{t("detail.contactEyebrow")}</p>
                    <h2 className="mt-3 text-3xl font-extrabold">{t("detail.contactTitle", { title: itemT("title") })}</h2>
                    <p className="mt-4 text-muted-foreground">{t("detail.contactDescription")}</p>
                </div>
                <ContactForm />
            </Container>
        </>
    );
}
