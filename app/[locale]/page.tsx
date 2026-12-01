import type { Metadata } from "next";
import Image from "next/image";
import {
  ArrowRight,
  Sprout,
  Wrench,
  Building2,
  Boxes,
  Dumbbell,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Container } from "@/components/site/container";
import { ContactForm } from "@/components/site/contact-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("home.metadata");

  return {
    title: t("title"),
    description: t("description"),
    openGraph: {
      title: t("ogTitle"),
      description: t("ogDescription"),
      type: "website",
    },
  };
}

const areas = [
  { icon: Sprout, key: "agriculture", slug: "agriculture" },
  { icon: Wrench, key: "engineering", slug: "engineering" },
  { icon: Building2, key: "construction", slug: "construction" },
  { icon: Boxes, key: "blockchain", slug: "blockchain" },
  { icon: Dumbbell, key: "fitness", slug: "design-gym" },
] as const;

export default async function HomePage() {
  const t = await getTranslations("home");

  return (
    <>
      <section className="relative isolate min-h-[620px] overflow-hidden sm:min-h-[720px]">
        <Image
          src="/images/hero.webp"
          alt={t("hero.imageAlt")}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 -z-0 bg-navy/60" />
        <Container className="relative z-10 flex min-h-[620px] flex-col justify-center py-28 sm:min-h-[720px] sm:py-40">
          <p className="font-semibold uppercase tracking-widest text-accent">
            Mtwapa · Kilifi · Kenya
          </p>
          <h1 className="mt-4 max-w-3xl text-5xl font-extrabold text-navy-foreground sm:text-7xl">
            {t("hero.titlePrefix")} <span className="text-accent">{t("hero.titleHighlight")}</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-navy-foreground/90">
            {t("hero.description")}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/projects" className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-semibold text-accent-foreground transition hover:opacity-90">
              {t("hero.projectsCta")}<ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/donate" className="rounded-full border border-navy-foreground/40 px-6 py-3 font-semibold text-navy-foreground transition hover:bg-navy-foreground/10">
              {t("hero.donateCta")}
            </Link>
          </div>
        </Container>
      </section>

      <section className="grid sm:grid-cols-3">
        <Link href="/about" className="bg-primary p-8 text-center text-primary-foreground transition hover:brightness-95">
          <h2 className="text-2xl font-bold">{t("quickLinks.missionTitle")}</h2>
          <p className="mt-2 text-sm opacity-90">{t("quickLinks.missionDescription")}</p>
        </Link>
        <Link href="/projects" className="bg-secondary p-8 text-center text-secondary-foreground transition hover:brightness-95">
          <h2 className="text-2xl font-bold">{t("quickLinks.projectsTitle")}</h2>
          <p className="mt-2 text-sm opacity-90">{t("quickLinks.projectsDescription")}</p>
        </Link>
        <Link href="/contact" className="bg-accent p-8 text-center text-accent-foreground transition hover:brightness-95">
          <h2 className="text-2xl font-bold">{t("quickLinks.contactTitle")}</h2>
          <p className="mt-2 text-sm opacity-80">{t("quickLinks.contactDescription")}</p>
        </Link>
      </section>

      <Container className="py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-semibold uppercase tracking-widest text-primary">{t("work.eyebrow")}</p>
          <h2 className="mt-3 text-4xl font-extrabold">{t("work.title")}</h2>
          <p className="mt-4 text-muted-foreground">{t("work.description")}</p>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-5">
          {areas.map(({ icon: Icon, key, slug }) => (
            <Link key={slug} href={`/projects/${slug}`} className="group rounded-2xl border border-border bg-card p-4 text-center transition duration-300 hover:-translate-y-1 hover:shadow-soft sm:p-8">
              <Icon className="mx-auto h-12 w-12 text-secondary transition-transform group-hover:scale-110" strokeWidth={1.5} />
              <p className="mt-4 break-words font-display text-lg font-bold">{t(`areas.${key}`)}</p>
              <span className="mt-2 inline-flex items-center gap-1 text-sm text-muted-foreground">{t("areas.explore")}<ArrowRight className="h-3 w-3" /></span>
            </Link>
          ))}
        </div>
      </Container>

      <Container className="pb-20">
        <div className="grid overflow-hidden rounded-3xl bg-header text-navy-foreground md:grid-cols-2">
          <div className="p-8 sm:p-12">
            <p className="font-semibold uppercase tracking-widest text-accent">{t("about.eyebrow")}</p>
            <h2 className="mt-3 text-3xl font-extrabold">{t("about.title")}</h2>
            <p className="mt-4 leading-relaxed opacity-90">{t("about.paragraphOne")}</p>
            <p className="mt-3 leading-relaxed opacity-90">{t("about.paragraphTwo")}</p>
            <Link href="/about" className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 font-semibold text-accent-foreground transition hover:opacity-90">
              {t("about.cta")}<ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="relative min-h-[300px] md:min-h-full">
            <Image src="/images/pages/fundi-kipusa-women-3.jpg" alt={t("about.imageAlt")} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
          </div>
        </div>
        <blockquote className="mx-auto mt-16 max-w-2xl text-center font-display text-2xl italic">
          &ldquo;{t("quote.text")}&rdquo;
          <footer className="mt-3 font-sans text-sm not-italic text-muted-foreground">Heino Dahmen, {t("quote.attribution")}</footer>
        </blockquote>
      </Container>

      <section className="bg-muted py-20">
        <Container className="grid min-w-0 items-center gap-10 md:grid-cols-2">
          <div className="relative min-h-[320px] overflow-hidden rounded-3xl shadow-soft sm:min-h-[420px]">
            <Image src="/images/nurse.webp" alt={t("health.imageAlt")} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
          </div>
          <div className="min-w-0">
            <p className="font-semibold uppercase tracking-widest text-primary">{t("health.eyebrow")}</p>
            <h2 className="mt-3 break-words text-3xl font-extrabold sm:text-4xl">{t("health.title")}</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">{t("health.description")}</p>
            <Link href="/health-services" className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground transition hover:opacity-90">
              {t("health.cta")}<ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Container>
      </section>

      <Container className="max-w-3xl py-20">
        <div className="mb-8 text-center">
          <p className="font-semibold uppercase tracking-widest text-primary">{t("contact.eyebrow")}</p>
          <h2 className="mt-3 text-4xl font-extrabold">{t("contact.title")}</h2>
          <p className="mt-4 text-muted-foreground">{t("contact.description")}</p>
        </div>
        <ContactForm />
      </Container>
    </>
  );
}
