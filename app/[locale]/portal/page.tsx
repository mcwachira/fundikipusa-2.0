import type { Metadata } from "next";
import NextLink from "next/link";
import { ArrowUpRight, BriefcaseBusiness, HeartPulse, ShieldCheck, ShoppingBag } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import { Container } from "@/components/site/container";
import { PageHero } from "@/components/site/page-hero";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("portal.metadata");
  return { title: t("title"), description: t("description") };
}

export default async function PortalPage() {
  const t = await getTranslations("portal");
  const cards = [
    {
      title: t("customers.title"),
      description: t("customers.description"),
      icon: ShoppingBag,
      links: [
        { href: "/login", label: t("login") },
        { href: "/signup", label: t("register") },
      ],
      account: true,
    },
    {
      title: t("nurses.title"),
      description: t("nurses.description"),
      icon: HeartPulse,
      links: [
        { href: "/nurse/login", label: t("login") },
        { href: "/nurse/signup", label: t("register") },
      ],
      info: true,
    },
    {
      title: t("employers.title"),
      description: t("employers.description"),
      icon: BriefcaseBusiness,
      links: [
        { href: "/employer/login", label: t("login") },
        { href: "/employer/signup", label: t("register") },
      ],
      note: t("employers.verification"),
    },
  ];

  return (
    <>
      <PageHero title={t("title")} subtitle={t("description")} />
      <Container className="py-12 sm:py-16 lg:py-20">
        <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-primary">
          {t("eyebrow")}
        </p>
        <div className="grid gap-5 lg:grid-cols-3">
          {cards.map(({ title, description, icon: Icon, links, account, info, note }) => (
            <section key={title} className="flex flex-col rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
              <div className="grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary">
                <Icon aria-hidden="true" className="size-6" />
              </div>
              <h2 className="mt-5 text-2xl font-bold">{title}</h2>
              <p className="mt-3 flex-1 leading-7 text-muted-foreground">{description}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                {links.map((item) => (
                  <NextLink key={item.href} href={item.href} className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">
                    {item.label}<ArrowUpRight aria-hidden="true" className="size-4" />
                  </NextLink>
                ))}
                {account && (
                  <NextLink href="/account" className="inline-flex items-center rounded-full border border-border px-4 py-2.5 text-sm font-semibold hover:bg-muted">
                    {t("account")}
                  </NextLink>
                )}
                {info && (
                  <Link href="/health-services" className="inline-flex items-center rounded-full border border-border px-4 py-2.5 text-sm font-semibold hover:bg-muted">
                    {t("nurses.info")}
                  </Link>
                )}
              </div>
              {note && <p className="mt-5 rounded-2xl bg-muted p-4 text-sm leading-6 text-muted-foreground">{note}</p>}
            </section>
          ))}
        </div>

        <section className="mt-8 flex flex-col gap-5 rounded-3xl border border-border bg-muted/60 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div className="flex items-start gap-4">
            <ShieldCheck aria-hidden="true" className="mt-1 size-6 shrink-0 text-primary" />
            <div>
              <h2 className="text-xl font-bold">{t("administration.title")}</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{t("administration.description")}</p>
              <p className="mt-1 text-sm text-muted-foreground">{t("administration.notice")}</p>
            </div>
          </div>
          <NextLink href="/admin/login" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-border px-5 py-3 text-sm font-semibold hover:bg-background">
            {t("administration.login")}<ArrowUpRight aria-hidden="true" className="size-4" />
          </NextLink>
        </section>
      </Container>
    </>
  );
}
