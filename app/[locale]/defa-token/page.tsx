import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { FileText, ArrowRight, Sprout, Leaf, Users } from "lucide-react";

import { Container } from "@/components/site/container";
import { PageHero } from "@/components/site/page-hero";

export const metadata: Metadata = {
    title: "DeFa-Token",
    description:
        "Discover the Fundi Kipusa Token (FKT) and its role in promoting decentralized farming, food security and sustainable household income.",
    openGraph: {
        title: "DeFa-Token by Fundi Kipusa",
        description:
            "Decentralized farming for food security in urban and peri-urban areas.",
    },
};

const benefits = [
    {
        icon: Sprout,
        title: "Food security",
        description:
            "Increase food availability through decentralized food production and sustainable farming.",
    },
    {
        icon: Users,
        title: "Household income",
        description:
            "Create opportunities for households to earn income through production, processing and sales.",
    },
    {
        icon: Leaf,
        title: "Sustainable farming",
        description:
            "Promote practical farming methods that support better yields and safer food chains.",
    },
];

const whitePapers = [
    {
        language: "English",
        description: "Read the DeFa-Token white paper in English.",
        href: "https://drive.google.com/file/d/1zNmjHdi8FNHNxwMnt5SU-pbZsEnh55F9/view?usp=sharing",
    },
    {
        language: "German",
        description: "Read the DeFa-Token white paper in German.",
        href: "https://drive.google.com/file/d/1U6AugNuWMsvWI6Lx0NLxRlw4aMYFzmwL/view?usp=sharing",
    },
];

export default function DefaTokenPage() {
    return (
        <>
            <PageHero
                title="DeFa-Token"
                subtitle="De-Fa stands for Decentralized Farming."
            />

            <Container className="py-12 sm:py-16 lg:py-20">
                <div className="mx-auto max-w-4xl">
                    <div className="mb-10 text-center">
                        <p className="text-sm font-semibold uppercase tracking-wider text-primary">
                            Decentralized Farming
                        </p>

                        <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                            Building a more food-secure future
                        </h2>

                        <p className="mx-auto mt-5 max-w-3xl text-base leading-8 text-muted-foreground sm:text-lg">
                            We believe the De-Fa movement is a necessary measure for
                            countries to feed themselves and create food security. It
                            increases food availability and reduces poverty by generating
                            income for households involved in production, processing and
                            sales.
                        </p>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                        <div className="rounded-3xl border border-border bg-card p-6 sm:p-8">
                            <h3 className="text-xl font-bold">The Fundi Kipusa Token</h3>

                            <p className="mt-4 leading-7 text-muted-foreground">
                                The Fundi Kipusa Token (FKT) is used to publicize and promote
                                decentralized farming and the broader De-Fa movement.
                            </p>
                        </div>

                        <div className="rounded-3xl border border-border bg-card p-6 sm:p-8">
                            <h3 className="text-xl font-bold">Farming 4.0</h3>

                            <p className="mt-4 leading-7 text-muted-foreground">
                                Our Farming 4.0 techniques help small farmers achieve better
                                yields and safer food chains, including in arid and
                                semi-arid regions.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="mt-16 grid gap-5 md:grid-cols-3">
                    {benefits.map(({ icon: Icon, title, description }) => (
                        <article
                            key={title}
                            className="rounded-3xl border border-border bg-card p-6 sm:p-8"
                        >
                            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-secondary text-secondary-foreground">
                                <Icon className="h-6 w-6" />
                            </div>

                            <h3 className="mt-5 text-xl font-bold">{title}</h3>

                            <p className="mt-3 leading-7 text-muted-foreground">
                                {description}
                            </p>
                        </article>
                    ))}
                </div>

                <section className="mt-16 rounded-3xl bg-muted p-6 sm:p-10 lg:p-12">
                    <div className="mx-auto max-w-3xl text-center">
                        <h2 className="text-2xl font-extrabold sm:text-3xl">
                            DeFa-Token white papers
                        </h2>

                        <p className="mt-3 leading-7 text-muted-foreground">
                            Learn more about the Fundi Kipusa Token and the decentralized
                            farming initiative.
                        </p>

                        <div className="mt-8 grid gap-4 sm:grid-cols-2">
                            {whitePapers.map((paper) => (
                                <a
                                    key={paper.language}
                                    href={paper.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 text-left transition-colors hover:border-primary"
                                >
                                    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-secondary text-secondary-foreground">
                                        <FileText className="h-5 w-5" />
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <h3 className="font-bold">
                                            White Paper ({paper.language})
                                        </h3>
                                        <p className="mt-1 text-sm text-muted-foreground">
                                            {paper.description}
                                        </p>
                                    </div>

                                    <ArrowRight className="h-5 w-5 shrink-0 text-primary" />
                                </a>
                            ))}
                        </div>

                    </div>
                </section>
            </Container>

            <section className="bg-accent py-16 text-center text-accent-foreground sm:py-20">
                <Container>
                    <h2 className="text-3xl font-extrabold sm:text-4xl">
                        Support decentralized farming
                    </h2>

                    <p className="mx-auto mt-4 max-w-2xl leading-7 opacity-90">
                        The Fundi Kipusa DeFa initiative promotes food security,
                        sustainable farming and economic opportunities for communities.
                    </p>

                    <Link
                        href="/contact"
                        className="mt-8 inline-flex items-center justify-center gap-2 rounded-full bg-background px-7 py-3 font-semibold text-foreground transition-opacity hover:opacity-90"
                    >
                        Enquire about DeFa-Token
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </Container>
            </section>
        </>
    );
}
