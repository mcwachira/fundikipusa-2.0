
import { Container } from "./container";

interface PageHeroProps {
    title: string;
    subtitle?: string;
}

export function PageHero({ title, subtitle }: PageHeroProps) {
    return (
        <section className="bg-header text-navy-foreground">
            <Container className="py-20 text-center sm:py-24">
                <h1 className="break-words font-display text-3xl font-extrabold tracking-tight min-[380px]:text-4xl sm:text-6xl">
                    {title}
                </h1>

                {subtitle && (
                    <p className="mx-auto mt-5 max-w-2xl text-base leading-7 opacity-90 sm:text-lg">
                        {subtitle}
                    </p>
                )}
            </Container>
        </section>
    );
}
