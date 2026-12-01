import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/site/container";
import { PageHero } from "@/components/site/page-hero";

type Section = { title: string; body: string };

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("privacy.metadata");
  return { title: t("title"), description: t("description") };
}

export default async function PrivacyPage() {
  const t = await getTranslations("privacy");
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
      </Container>
    </>
  );
}
