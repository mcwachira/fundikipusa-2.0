import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/site/container";
import { PageHero } from "@/components/site/page-hero";

type Section = { title: string; body: string };

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("cookies.metadata");
  return { title: t("title"), description: t("description") };
}

export default async function CookiesPage() {
  const t = await getTranslations("cookies");
  const sections = t.raw("sections") as Section[];

  return (
    <>
      <PageHero title={t("title")} subtitle={t("intro")} />
      <Container className="max-w-4xl py-12 sm:py-16">
        <p className="text-sm font-medium text-muted-foreground">{t("updated")}</p>
        <div className="mt-8 space-y-8">
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="text-xl font-bold">{section.title}</h2>
              <p className="mt-3 leading-7 text-muted-foreground">{section.body}</p>
            </section>
          ))}
        </div>
        <p className="mt-8 rounded-2xl border border-border bg-muted/60 p-5 text-sm leading-6 text-muted-foreground">{t("review")}</p>
      </Container>
    </>
  );
}
