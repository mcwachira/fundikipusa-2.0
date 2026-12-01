import type { Metadata } from "next";
import { Mail, Phone, MapPin } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/site/container";
import { PageHero } from "@/components/site/page-hero";
import { ContactForm } from "@/components/site/contact-form";
import { contact } from "@/lib/site-data";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("contact.metadata");

    return {
        title: t("title"),
        description: t("description"),
        openGraph: { title: t("ogTitle"), description: t("ogDescription") },
    };
}

export default async function ContactPage() {
    const t = await getTranslations("contact");
    const contactItems = [
        { icon: Mail, key: "email", value: contact.email, href: `mailto:${contact.email}` },
        { icon: Phone, key: "phone", value: contact.phone, href: `tel:${contact.phone.replace(/\s+/g, "")}` },
        { icon: MapPin, key: "address", value: contact.address, href: null },
    ];

    return (
        <>
            <PageHero title={t("hero.title")} subtitle={t("hero.subtitle")} />
            <Container className="py-12 sm:py-16 lg:py-20">
                <div className="grid min-w-0 gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
                    <div className="min-w-0 space-y-6">
                        <div className="max-w-lg">
                            <p className="text-sm font-semibold uppercase tracking-wider text-primary">{t("introduction.eyebrow")}</p>
                            <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">{t("introduction.title")}</h2>
                            <p className="mt-4 leading-7 text-muted-foreground">{t("introduction.description")}</p>
                        </div>
                        <div className="grid min-w-0 gap-4">
                            {contactItems.map(({ icon: Icon, key, value, href }) => {
                                const content = (
                                    <div className="flex min-w-0 items-start gap-4 rounded-2xl border border-border bg-card p-5 transition-colors hover:bg-muted/50 sm:p-6">
                                        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-secondary text-secondary-foreground">
                                            <Icon className="h-5 w-5" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm font-medium text-muted-foreground">{t(`details.${key}`)}</p>
                                            <p className="mt-1 break-words font-semibold">{value}</p>
                                        </div>
                                    </div>
                                );

                                return href ? (
                                    <a key={key} href={href} className="block min-w-0 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">{content}</a>
                                ) : <div key={key} className="min-w-0">{content}</div>;
                            })}
                        </div>
                    </div>
                    <div className="min-w-0">
                        <div className="rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-8 lg:p-10">
                            <div className="mb-7">
                                <h2 className="text-2xl font-bold">{t("form.title")}</h2>
                                <p className="mt-2 text-sm leading-6 text-muted-foreground">{t("form.description")}</p>
                            </div>
                            <ContactForm />
                        </div>
                    </div>
                </div>
            </Container>
        </>
    );
}
